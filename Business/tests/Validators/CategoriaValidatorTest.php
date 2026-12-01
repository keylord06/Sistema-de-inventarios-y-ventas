<?php
declare(strict_types=1);

namespace App\Tests\Validators;

use App\Validators\CategoriaValidator;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

final class CategoriaValidatorTest extends TestCase
{
    private CategoriaValidator $validator;

    protected function setUp(): void
    {
        $this->validator = new CategoriaValidator();
    }

    public function testAceptaUnaCategoriaValida(): void
    {
        self::assertSame([], $this->validator->validate(['nombre' => 'Bebidas']));
    }

    #[DataProvider('nombresInvalidos')]
    public function testRechazaNombreInvalido(mixed $nombre): void
    {
        $errores = $this->validator->validate(['nombre' => $nombre]);

        self::assertArrayHasKey('nombre', $errores);
    }

    public static function nombresInvalidos(): array
    {
        return [
            'vacio' => [''],
            'muy corto' => ['A'],
            'muy largo' => [str_repeat('a', 101)],
            'no es texto' => [123],
            'nulo' => [null],
        ];
    }
}
