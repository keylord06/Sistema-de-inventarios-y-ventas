<?php
declare(strict_types=1);

namespace App\Tests\Validators;

use App\Validators\VentaValidator;
use PHPUnit\Framework\TestCase;

final class VentaValidatorTest extends TestCase
{
    private VentaValidator $validator;

    protected function setUp(): void
    {
        $this->validator = new VentaValidator();
    }

    public function testAceptaUnaVentaValida(): void
    {
        self::assertSame([], $this->validator->validate($this->ventaValida()));
    }

    public function testElClienteEsOpcional(): void
    {
        $venta = $this->ventaValida();
        $venta['cliente_id'] = null;

        self::assertSame([], $this->validator->validate($venta));
    }

    public function testRechazaClienteNegativo(): void
    {
        $venta = $this->ventaValida();
        $venta['cliente_id'] = -1;

        self::assertArrayHasKey('cliente_id', $this->validator->validate($venta));
    }

    public function testExigeElUsuario(): void
    {
        $venta = $this->ventaValida();
        unset($venta['usuario_id']);

        self::assertArrayHasKey('usuario_id', $this->validator->validate($venta));
    }

    public function testRechazaVentaSinProductos(): void
    {
        $venta = $this->ventaValida();
        $venta['items'] = [];

        self::assertArrayHasKey('items', $this->validator->validate($venta));
    }

    public function testRechazaCantidadCero(): void
    {
        $venta = $this->ventaValida();
        $venta['items'][0]['cantidad'] = 0;

        self::assertArrayHasKey('items.0', $this->validator->validate($venta));
    }

    public function testIndicaCualProductoEstaMal(): void
    {
        $venta = $this->ventaValida();
        $venta['items'][1]['producto_id'] = -7;

        $errores = $this->validator->validate($venta);

        self::assertArrayHasKey('items.1', $errores);
        self::assertArrayNotHasKey('items.0', $errores);
    }

    private function ventaValida(): array
    {
        return [
            'cliente_id' => 1,
            'usuario_id' => 1,
            'items' => [
                ['producto_id' => 3, 'cantidad' => 2],
                ['producto_id' => 5, 'cantidad' => 1],
            ],
        ];
    }
}
