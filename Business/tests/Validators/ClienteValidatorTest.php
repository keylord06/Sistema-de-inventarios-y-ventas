<?php
declare(strict_types=1);

namespace App\Tests\Validators;

use App\Validators\ClienteValidator;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

final class ClienteValidatorTest extends TestCase
{
    private ClienteValidator $validator;

    protected function setUp(): void
    {
        $this->validator = new ClienteValidator();
    }

    public function testAceptaUnClienteValido(): void
    {
        self::assertSame([], $this->validator->validate($this->clienteValido()));
    }

    public function testTelefonoYEmailSonOpcionales(): void
    {
        $cliente = $this->clienteValido();
        unset($cliente['telefono'], $cliente['email']);

        self::assertSame([], $this->validator->validate($cliente));
    }

    #[DataProvider('camposInvalidos')]
    public function testRechazaCamposInvalidos(string $campo, mixed $valor): void
    {
        $cliente = $this->clienteValido();
        $cliente[$campo] = $valor;

        self::assertArrayHasKey($campo, $this->validator->validate($cliente));
    }

    public static function camposInvalidos(): array
    {
        return [
            'cedula vacia' => ['cedula', ''],
            'cedula muy larga' => ['cedula', str_repeat('1', 21)],
            'nombre muy corto' => ['nombre_completo', 'A'],
            'telefono muy largo' => ['telefono', str_repeat('8', 21)],
            'email sin formato' => ['email', 'correo-invalido'],
        ];
    }

    private function clienteValido(): array
    {
        return [
            'cedula' => '702340567',
            'nombre_completo' => 'Ana Lucia Vargas',
            'telefono' => '8888-1234',
            'email' => 'ana@correo.com',
        ];
    }
}
