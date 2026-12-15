<?php
$zip = new ZipArchive();
$path = '/tmp/test.xlsx';
$zip->open($path, ZipArchive::CREATE);
$zip->addFromString('xl/workbook.xml', '<workbook/>');
$zip->close();
$zip2 = new ZipArchive();
echo $zip2->open($path) === true ? "ZipArchive funciona OK\n" : "ZipArchive fallo\n";
unlink($path);
