<?php
declare (strict_types=1);

namespace App\Validators;

use Respect\Validation\ValidatorBuilder as v;

final class UsuarioValidator {

    public function validateCreate(array $data): array {
        $errores = [];

        if (!v::stringType()->notBlank()->length(v::between(3, 50))->validate($data['username'] ?? null)) {
            $errores['username'] = 'El usuario es obligatorio y debe tener entre 3 y 50 caracteres';
        }
        if (!v::stringType()->length(v::between(8, 255))->validate($data['password'] ?? null)) {
            $errores['password'] = 'La contraseña es obligatoria y debe tener al menos 8 caracteres';
        }
        if (!v::intVal()->in([1, 2, 3])->validate($data['rol_id'] ?? null)) {
            $errores['rol_id'] = 'Debe seleccionar un rol válido';
        }

        return $errores;
    }

    public function validateUpdate(array $data): array {
        $errores = [];

        if (array_key_exists('username', $data)
            && !v::stringType()->notBlank()->length(v::between(3, 50))->validate($data['username'])) {
            $errores['username'] = 'El usuario debe tener entre 3 y 50 caracteres';
        }
        if (!empty($data['password'])
            && !v::stringType()->length(v::between(8, 255))->validate($data['password'])) {
            $errores['password'] = 'La contraseña debe tener al menos 8 caracteres';
        }
        if (array_key_exists('rol_id', $data)
            && !v::intVal()->in([1, 2, 3])->validate($data['rol_id'])) {
            $errores['rol_id'] = 'Debe seleccionar un rol válido';
        }

        return $errores;
    }
}
