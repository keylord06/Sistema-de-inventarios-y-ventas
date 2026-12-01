<?php
declare(strict_types=1);

namespace App\Tests\Validators;

use App\Validators\ProveedorValidator;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

final class ProveedorValidatorTest extends TestCase
{
    private ProveedorValidator $validator;

    protected function setUp(): void
    {
        $this->validator = new ProveedorValidator();
    }

    public function testAceptaUnProveedorValido(): void
    {
        self::assertSame([], $this->validator->validate($this->proveedorValido()));
    }

    public function testTelefonoYEmailSonOpcionales(): void
    {
        self::assertSame([], $this->validator->validate(['nombre' => 'Distribuidora Caribe']));
    }

    #[DataProvider('camposInvalidos')]
    public function testRechazaCamposInvalidos(string $campo, mixed $valor): void
    {
        $proveedor = $this->proveedorValido();
        $proveedor[$campo] = $valor;

        self::assertArrayHasKey($campo, $this->validator->validate($proveedor));
    }

    public static function camposInvalidos(): array
    {
        return [
            'nombre vacio' => ['nombre', ''],
            'nombre muy corto' => ['nombre', 'A'],
            'telefono muy largo' => ['telefono', str_repeat('2', 21)],
            'email sin formato' => ['email', 'proveedor.com'],
        ];
    }

    private function proveedorValido(): array
    {
        return [
            'nombre' => 'Distribuidora Caribe',
            'telefono' => '2710-5555',
            'email' => 'ventas@caribe.com',
        ];
    }
}
