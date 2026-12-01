<?php
declare(strict_types=1);

namespace App\Tests\Validators;

use App\Validators\ProductoValidator;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

final class ProductoValidatorTest extends TestCase
{
    private ProductoValidator $validator;

    protected function setUp(): void
    {
        $this->validator = new ProductoValidator();
    }

    public function testAceptaUnProductoValido(): void
    {
        self::assertSame([], $this->validator->validate($this->productoValido()));
    }

    public function testProveedorYStockSonOpcionales(): void
    {
        $producto = $this->productoValido();
        unset($producto['proveedor_id'], $producto['stock'], $producto['stock_minimo']);

        self::assertSame([], $this->validator->validate($producto));
    }

    public function testAceptaPrecioCero(): void
    {
        $producto = $this->productoValido();
        $producto['precio'] = 0;

        self::assertSame([], $this->validator->validate($producto));
    }

    #[DataProvider('camposInvalidos')]
    public function testRechazaCamposInvalidos(string $campo, mixed $valor): void
    {
        $producto = $this->productoValido();
        $producto[$campo] = $valor;

        self::assertArrayHasKey($campo, $this->validator->validate($producto));
    }

    public static function camposInvalidos(): array
    {
        return [
            'codigo vacio' => ['codigo', ''],
            'codigo muy largo' => ['codigo', str_repeat('X', 51)],
            'nombre muy corto' => ['nombre', 'A'],
            'categoria cero' => ['categoria_id', 0],
            'categoria negativa' => ['categoria_id', -3],
            'proveedor negativo' => ['proveedor_id', -1],
            'precio negativo' => ['precio', -1],
            'precio no numerico' => ['precio', 'abc'],
            'stock negativo' => ['stock', -5],
            'stock decimal' => ['stock', 2.5],
            'stock minimo negativo' => ['stock_minimo', -1],
        ];
    }

    public function testExigeLosCamposObligatorios(): void
    {
        $errores = $this->validator->validate([]);

        self::assertArrayHasKey('codigo', $errores);
        self::assertArrayHasKey('nombre', $errores);
        self::assertArrayHasKey('categoria_id', $errores);
        self::assertArrayHasKey('precio', $errores);
    }

    private function productoValido(): array
    {
        return [
            'codigo' => 'PRD-001',
            'nombre' => 'Arroz 1kg',
            'categoria_id' => 1,
            'proveedor_id' => 2,
            'precio' => 1500.50,
            'stock' => 20,
            'stock_minimo' => 5,
        ];
    }
}
