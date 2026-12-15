<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ProjectRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isArchitect() ?? false;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'min:2', 'max:160'],
            'location' => ['required', 'string', 'min:2', 'max:200'],
            'latitude' => ['nullable', 'required_with:longitude', 'numeric', 'between:-90,90'],
            'longitude' => ['nullable', 'required_with:latitude', 'numeric', 'between:-180,180'],
            'client' => ['required', 'string', 'min:2', 'max:160'],
            'startDate' => ['required', 'date_format:Y-m-d'],
            'durationDays' => ['required', 'integer', 'min:1', 'max:3650'],
            'totalBudget' => ['required', 'numeric', 'min:0', 'decimal:0,2'],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Ingresa el nombre de la obra.',
            'name.min' => 'El nombre debe tener al menos 2 caracteres.',
            'name.max' => 'El nombre supera la longitud permitida.',
            'location.required' => 'Ingresa la ubicación de la obra.',
            'location.min' => 'La ubicación debe tener al menos 2 caracteres.',
            'location.max' => 'La ubicación supera la longitud permitida.',
            'latitude.between' => 'La latitud de la ubicación no es válida.',
            'longitude.between' => 'La longitud de la ubicación no es válida.',
            'latitude.required_with' => 'Registra la latitud y longitud juntas.',
            'longitude.required_with' => 'Registra la latitud y longitud juntas.',
            'client.required' => 'Ingresa el nombre del contratante.',
            'client.min' => 'El contratante debe tener al menos 2 caracteres.',
            'client.max' => 'El contratante supera la longitud permitida.',
            'startDate.date_format' => 'Selecciona una fecha válida.',
            'durationDays.integer' => 'El plazo debe ser un número entero.',
            'durationDays.min' => 'El plazo debe ser de al menos un día.',
            'durationDays.max' => 'El plazo supera el máximo permitido.',
            'totalBudget.numeric' => 'Ingresa un presupuesto válido.',
            'totalBudget.min' => 'El presupuesto no puede ser negativo.',
        ];
    }
}
