<?php
declare(strict_types=1);

namespace App\Tests\Validators;

use App\Validators\UsuarioValidator;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

final class UsuarioValidatorTest extends TestCase
{
    private UsuarioValidator $validator;

    protected function setUp(): void
    {
        $this->validator = new UsuarioValidator();
    }

    public function testAceptaUnUsuarioValidoAlCrear(): void
    {
        self::assertSame([], $this->validator->validateCreate($this->usuarioValido()));
    }

    #[DataProvider('camposInvalidosAlCrear')]
    public function testRechazaCamposInvalidosAlCrear(string $campo, mixed $valor): void
    {
        $usuario = $this->usuarioValido();
        $usuario[$campo] = $valor;

        self::assertArrayHasKey($campo, $this->validator->validateCreate($usuario));
    }

    public static function camposInvalidosAlCrear(): array
    {
        return [
            'usuario muy corto' => ['username', 'ab'],
            'usuario vacio' => ['username', ''],
            'clave muy corta' => ['password', '1234'],
            'rol inexistente' => ['rol_id', 4],
            'rol no numerico' => ['rol_id', 'admin'],
        ];
    }

    public function testAlCrearExigeTodosLosCampos(): void
    {
        $errores = $this->validator->validateCreate([]);

        self::assertArrayHasKey('username', $errores);
        self::assertArrayHasKey('password', $errores);
        self::assertArrayHasKey('rol_id', $errores);
    }

    public function testAlActualizarTodosLosCamposSonOpcionales(): void
    {
        self::assertSame([], $this->validator->validateUpdate([]));
    }

    public function testAlActualizarUnaClaveVaciaNoSeValida(): void
    {
        self::assertSame([], $this->validator->validateUpdate(['password' => '']));
    }

    #[DataProvider('camposInvalidosAlActualizar')]
    public function testRechazaCamposInvalidosAlActualizar(string $campo, mixed $valor): void
    {
        self::assertArrayHasKey($campo, $this->validator->validateUpdate([$campo => $valor]));
    }

    public static function camposInvalidosAlActualizar(): array
    {
        return [
            'usuario muy corto' => ['username', 'ab'],
            'clave muy corta' => ['password', '1234'],
            'rol inexistente' => ['rol_id', 9],
        ];
    }

    private function usuarioValido(): array
    {
        return [
            'username' => 'vendedor1',
            'password' => 'Clave1234',
            'rol_id' => 2,
        ];
    }
}

