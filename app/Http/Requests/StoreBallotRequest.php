<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreBallotRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, array<int, string>>
     */
    public function rules(): array
    {
        return [
            'votes' => ['required', 'array', 'min:1'],
            'votes.*' => ['required', 'integer'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'votes.required' => 'Selecciona al menos una nominación antes de enviar tu voto.',
            'votes.array' => 'El formato de la papeleta no es válido.',
            'votes.min' => 'Selecciona al menos una nominación antes de enviar tu voto.',
            'votes.*.required' => 'Cada selección debe indicar una nominación.',
            'votes.*.integer' => 'El formato de la papeleta no es válido.',
        ];
    }

    /**
     * @return array<int|string, mixed>
     */
    public function ballotVotes(): array
    {
        return $this->validated('votes');
    }
}
