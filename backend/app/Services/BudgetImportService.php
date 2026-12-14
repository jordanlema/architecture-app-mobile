<?php

namespace App\Services;

use App\Support\Messages;
use ZipArchive;

class BudgetImportService
{
    private const HEADER_LIMIT = 20;
    private const ROW_LIMIT = 5000;
    private const WARNING_LIMIT = 100;
    private const UNITS = ['u', 'un', 'und', 'unidad', 'm', 'm2', 'm3', 'kg', 'g', 'lb', 'qq', 'ton', 'l', 'lt', 'gal', 'saco', 'h', 'hr', 'jornal', 'dia', 'mes', 'punto', 'viaje', 'global'];
    private const HEADERS = [
        ['categoria', 'capitulo', 'grupo'],
        ['descripcion', 'detalle', 'rubro', 'actividad'],
        ['unidad', 'und', 'u'],
        ['cantidad', 'cant'],
        ['precio unitario', 'p u', 'pu', 'precio unit'],
    ];

    public function preview(string $path): array
    {
        $zip = new ZipArchive();
        if ($zip->open($path) !== true) {
            throw new \RuntimeException(Messages::BUDGET_FILE_INVALID);
        }

        try {
            $rows = $this->readRows($zip);
        } finally {
            $zip->close();
        }

        return $this->buildPreview($rows);
    }

    private function readRows(ZipArchive $zip): array
    {
        $sheetPath = $this->firstSheetPath($zip);
        $xml = $this->readXml($zip, $sheetPath);
        $shared = $this->sharedStrings($zip);
        $rows = [];
        foreach ($xml->children('http://schemas.openxmlformats.org/spreadsheetml/2006/main')->sheetData->row as $row) {
            $rows[] = $this->parseSheetRow($row, $shared);
        }

        return $rows;
    }

    private function firstSheetPath(ZipArchive $zip): string
    {
        $workbook = $this->readXml($zip, 'xl/workbook.xml');
        $main = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
        $rels = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
        $sheet = $workbook->children($main)->sheets->children($main)->sheet[0] ?? null;
        $relationId = $sheet !== null ? (string) $sheet->attributes($rels)['id'] : '';
        $relationships = $this->readXml($zip, 'xl/_rels/workbook.xml.rels');
        return $this->resolveSheetTarget($relationships, $relationId);
    }

    private function resolveSheetTarget(\SimpleXMLElement $xml, string $relationId): string
    {
        $namespace = 'http://schemas.openxmlformats.org/package/2006/relationships';
        foreach ($xml->children($namespace)->Relationship as $relationship) {
            $attributes = $relationship->attributes();
            if ((string) ($attributes['Id'] ?? '') !== $relationId) {
                continue;
            }

            return $this->resolveTargetPath((string) ($attributes['Target'] ?? ''));
        }

        throw new \RuntimeException(Messages::BUDGET_FILE_INVALID);
    }

    private function resolveTargetPath(string $target): string
    {
        $target = ltrim($target, '/');
        return str_starts_with($target, 'xl/') ? $target : 'xl/'.$target;
    }

    private function readXml(ZipArchive $zip, string $path): \SimpleXMLElement
    {
        $contents = $zip->getFromName($path);
        $xml = $contents === false ? false : simplexml_load_string($contents, \SimpleXMLElement::class, LIBXML_NONET);
        if ($xml === false) {
            throw new \RuntimeException(Messages::BUDGET_FILE_INVALID);
        }

        return $xml;
    }

    private function sharedStrings(ZipArchive $zip): array
    {
        if ($zip->locateName('xl/sharedStrings.xml') === false) {
            return [];
        }

        $xml = $this->readXml($zip, 'xl/sharedStrings.xml');
        $namespace = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
        return array_map(fn ($item) => $this->textNodes($item, $namespace), iterator_to_array($xml->children($namespace)->si));
    }

    private function parseSheetRow(\SimpleXMLElement $row, array $shared): array
    {
        $cells = [];
        $namespace = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
        foreach ($row->children($namespace)->c as $cell) {
            $attributes = $cell->attributes();
            $column = $this->columnIndex((string) ($attributes['r'] ?? ''));
            $cells[$column] = $this->cellValue($cell, $shared, $namespace, (string) ($attributes['t'] ?? ''));
        }

        return $cells;
    }

    private function cellValue(\SimpleXMLElement $cell, array $shared, string $namespace, string $type): string
    {
        $children = $cell->children($namespace);
        if ($type === 's') {
            return $shared[(int) ($children->v ?? -1)] ?? '';
        }
        if ($type === 'inlineStr') {
            return $this->textNodes($children->is, $namespace);
        }

        return (string) ($children->v ?? '');
    }

    private function textNodes(\SimpleXMLElement $node, string $namespace): string
    {
        $value = '';
        foreach ($node->children($namespace)->t as $text) {
            $value .= (string) $text;
        }
        foreach ($node->children($namespace)->r as $run) {
            $value .= (string) $run->children($namespace)->t;
        }

        return trim($value);
    }

    private function columnIndex(string $cellReference): int
    {
        preg_match('/^[A-Z]+/', strtoupper($cellReference), $matches);
        $index = 0;
        foreach (str_split($matches[0] ?? '') as $letter) {
            $index = ($index * 26) + ord($letter) - 64;
        }

        return $index - 1;
    }

    private function buildPreview(array $rows): array
    {
        if (count($rows) > self::ROW_LIMIT) {
            throw new \RuntimeException(Messages::BUDGET_FILE_INVALID);
        }
        $headerIndex = $this->findHeaderIndex($rows);
        if ($headerIndex < 0) {
            throw new \RuntimeException(Messages::BUDGET_HEADER_INVALID);
        }
        $columns = $this->headerColumns($rows[$headerIndex]);
        [$groups, $warnings] = $this->groupRows($rows, $headerIndex, $columns);
        if ($groups === []) {
            throw new \RuntimeException(Messages::BUDGET_NO_ITEMS);
        }

        return $this->calculatePreview($groups, $warnings);
    }

    private function findHeaderIndex(array $rows): int
    {
        foreach (array_slice($rows, 0, self::HEADER_LIMIT) as $index => $row) {
            $headers = array_map($this->normalizeHeader(...), $row);
            if ($this->hasRequiredHeaders($headers)) {
                return $index;
            }
        }

        return -1;
    }

    private function hasRequiredHeaders(array $headers): bool
    {
        foreach (self::HEADERS as $aliases) {
            if (! array_intersect($aliases, $headers)) {
                return false;
            }
        }

        return true;
    }

    private function headerColumns(array $row): array
    {
        $headers = array_map($this->normalizeHeader(...), $row);
        return [
            'category' => $this->findAlias($headers, self::HEADERS[0]),
            'description' => $this->findAlias($headers, self::HEADERS[1]),
            'unit' => $this->findAlias($headers, self::HEADERS[2]),
            'quantity' => $this->findAlias($headers, self::HEADERS[3]),
            'price' => $this->findAlias($headers, self::HEADERS[4]),
            'code' => $this->findAlias($headers, ['codigo', 'cod', 'item']),
        ];
    }

    private function findAlias(array $headers, array $aliases): ?int
    {
        foreach ($headers as $index => $header) {
            if (in_array($header, $aliases, true)) {
                return $index;
            }
        }

        return null;
    }

    private function groupRows(array $rows, int $headerIndex, array $columns): array
    {
        $groups = [];
        $warnings = [];
        foreach (array_slice($rows, $headerIndex + 1) as $offset => $row) {
            $this->addRow($groups, $warnings, $this->parseRow($row, $columns, $headerIndex + $offset + 2));
        }

        return [$groups, $warnings];
    }

    private function parseRow(array $row, array $columns, int $rowNumber): array
    {
        return [
            'category' => $this->cellText($row[$columns['category']] ?? null),
            'code' => $columns['code'] === null ? '' : $this->cellText($row[$columns['code']] ?? null),
            'description' => $this->cellText($row[$columns['description']] ?? null),
            'unit' => $this->cellText($row[$columns['unit']] ?? null),
            'quantity' => $this->cellNumber($row[$columns['quantity']] ?? null),
            'unitPrice' => $this->cellNumber($row[$columns['price']] ?? null),
            'rowNumber' => $rowNumber,
        ];
    }

    private function addRow(array &$groups, array &$warnings, array $row): void
    {
        if ($this->isEmptyRow($row)) {
            return;
        }
        $invalid = $this->rowWarning($row);
        if ($invalid !== null) {
            if (count($warnings) < self::WARNING_LIMIT) {
                $warnings[] = $invalid;
            }
            return;
        }
        $unit = $this->normalizeUnit($row['unit']);
        if (! in_array($unit, self::UNITS, true)) {
            $warnings[] = sprintf('Fila %d: la unidad "%s" no está permitida.', $row['rowNumber'], $row['unit']);
            return;
        }

        $this->appendItem($groups, $row, $unit);
    }

    private function isEmptyRow(array $row): bool
    {
        return $row['category'] === '' && $row['code'] === '' && $row['description'] === ''
            && $row['unit'] === '' && $row['quantity'] === null && $row['unitPrice'] === null;
    }

    private function rowWarning(array $row): ?string
    {
        if ($row['category'] === '' || $row['description'] === '' || $row['unit'] === ''
            || $row['quantity'] === null || $row['quantity'] <= 0 || $row['unitPrice'] === null || $row['unitPrice'] < 0) {
            return sprintf('Fila %d: faltan datos o hay valores numéricos inválidos.', $row['rowNumber']);
        }

        return null;
    }

    private function appendItem(array &$groups, array $row, string $unit): void
    {
        $key = mb_strtolower(trim($row['category']));
        $groups[$key] ??= ['name' => trim($row['category']), 'subtotal' => 0.0, 'items' => []];
        $total = round($row['quantity'] * $row['unitPrice'], 2);
        $groups[$key]['items'][] = [
            'code' => trim($row['code']) ?: null,
            'description' => trim($row['description']),
            'unit' => $unit,
            'quantity' => $row['quantity'],
            'unitPrice' => $row['unitPrice'],
            'total' => $total,
        ];
    }

    private function calculatePreview(array $groups, array $warnings): array
    {
        $categories = array_values($groups);
        $items = 0;
        $total = 0.0;
        foreach ($categories as &$category) {
            $category['subtotal'] = round(array_sum(array_column($category['items'], 'total')), 2);
            $items += count($category['items']);
            $total += $category['subtotal'];
        }

        return ['categories' => $categories, 'summary' => ['categories' => count($categories), 'items' => $items, 'total' => round($total, 2)], 'warnings' => $warnings];
    }

    private function cellText(mixed $value): string
    {
        return is_scalar($value) ? trim((string) $value) : '';
    }

    private function cellNumber(string $value): ?float
    {
        if ($value === '') {
            return null;
        }
        $cleaned = preg_replace('/\s|[$€]/u', '', $value) ?? '';
        $decimal = strrpos($cleaned, ',') > strrpos($cleaned, '.') ? ',' : '.';
        $thousands = $decimal === ',' ? '.' : ',';
        $number = str_replace($thousands, '', $cleaned);
        if (str_contains($number, $decimal)) {
            $parts = explode($decimal, $number);
            $fraction = array_pop($parts) ?? '';
            $number = implode('', $parts).($fraction === '' ? '' : '.'.$fraction);
        }

        return is_numeric($number) ? (float) $number : null;
    }

    private function normalizeHeader(string $value): string
    {
        $lowercase = mb_strtolower($value);
        $ascii = strtr($lowercase, ['á' => 'a', 'é' => 'e', 'í' => 'i', 'ó' => 'o', 'ú' => 'u', 'ü' => 'u', 'ñ' => 'n']);
        $normalized = preg_replace('/[^a-z0-9 ]/', ' ', $ascii) ?? '';

        return trim(preg_replace('/\s+/', ' ', $normalized) ?? '');
    }

    private function normalizeUnit(string $value): string
    {
        $normalized = mb_strtolower(trim($value));
        return ['m²' => 'm2', 'm³' => 'm3', 'unidad' => 'und', 'unidades' => 'und'][$normalized] ?? $normalized;
    }
}
