<?php
declare(strict_types=1);

namespace App\controllers;

use App\Models\User;
use Illuminate\Database\QueryException;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class Usuario extends BaseController {

    public function read(Request $request, Response $response, array $args): Response {
        $this->db();

        if (isset($args['id'])) {
            $usuario = User::find($args['id']);
            if ($usuario === null) {
                return $this->json($response, ['error' => 'Usuario no encontrado.'], 404);
            }
            return $this->json($response, ['data' => $usuario->toArray()]);
        }

        $usuarios = User::query()->orderBy('username')->get()->toArray();
        return $this->json($response, ['data' => $usuarios]);
    }

    public function create(Request $request, Response $response, array $args): Response {
        $data = $this->body($request);
        $username = trim((string) ($data['username'] ?? ''));
        $password = (string) ($data['password'] ?? '');
        $rolId = (int) ($data['rol_id'] ?? 0);

        if ($username === '' || mb_strlen($username) > 50) {
            return $this->json($response, ['errors' => ['username' => 'Es obligatorio y debe tener máximo 50 caracteres.']], 422);
        }
        if (mb_strlen($password) < 8) {
            return $this->json($response, ['errors' => ['password' => 'Es obligatoria y debe tener al menos 8 caracteres.']], 422);
        }
        if (!in_array($rolId, [1, 2, 3], true)) {
            return $this->json($response, ['errors' => ['rol_id' => 'Debe ser un rol válido.']], 422);
        }

        $this->db();
        try {
            $usuario = User::create([
                'username' => $username,
                'password' => password_hash($password, PASSWORD_BCRYPT),
                'rol_id' => $rolId,
                'activo' => true
            ]);
        } catch (QueryException $e) {
            if ($this->codigoMysql($e) === 1062) {
                return $this->json($response, ['error' => 'El nombre de usuario ya existe.'], 409);
            }
            throw $e;
        }
        return $this->json($response, ['data' => $usuario->toArray()], 201);
    }

    public function update(Request $request, Response $response, array $args): Response {
        $this->db();
        $usuario = User::find($args['id']);
        if ($usuario === null) {
            return $this->json($response, ['error' => 'Usuario no encontrado.'], 404);
        }

        $data = $this->body($request);

        if (isset($data['username'])) {
            $username = trim((string) $data['username']);
            if ($username === '' || mb_strlen($username) > 50) {
                return $this->json($response, ['errors' => ['username' => 'Es obligatorio y debe tener máximo 50 caracteres.']], 422);
            }
            $usuario->username = $username;
        }

        if (isset($data['rol_id'])) {
            $rolId = (int) $data['rol_id'];
            if (!in_array($rolId, [1, 2, 3], true)) {
                return $this->json($response, ['errors' => ['rol_id' => 'Debe ser un rol válido.']], 422);
            }
            $usuario->rol_id = $rolId;
        }

        if (isset($data['activo'])) {
            $usuario->activo = (bool) $data['activo'];
        }

        if (!empty($data['password'])) {
            $password = (string) $data['password'];
            if (mb_strlen($password) < 8) {
                return $this->json($response, ['errors' => ['password' => 'Debe tener al menos 8 caracteres.']], 422);
            }
            $usuario->password = password_hash($password, PASSWORD_BCRYPT);
        }

        try {
            $usuario->save();
        } catch (QueryException $e) {
            if ($this->codigoMysql($e) === 1062) {
                return $this->json($response, ['error' => 'El nombre de usuario ya existe.'], 409);
            }
            throw $e;
        }
        return $this->json($response, ['data' => $usuario->toArray()]);
    }

    // No se elimina en duro: la tabla ventas depende de usuarios.id (usuario_id).
    public function delete(Request $request, Response $response, array $args): Response {
        $this->db();
        $usuario = User::find($args['id']);
        if ($usuario === null) {
            return $this->json($response, ['error' => 'Usuario no encontrado.'], 404);
        }

        $usuario->activo = false;
        $usuario->save();
        return $this->json($response, ['message' => 'Usuario desactivado exitosamente.']);
    }
}
