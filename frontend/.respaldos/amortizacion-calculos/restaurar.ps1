# Deshace el cambio "amortizacion.calculos": devuelve el componente original y borra el archivo nuevo.
# Ejecutar desde la carpeta frontend:  powershell -File .respaldos/amortizacion-calculos/restaurar.ps1
$componente = 'src/app/features/prestamos/ui/components/tabla-amortizacion/tabla-amortizacion.ts'
Copy-Item '.respaldos/amortizacion-calculos/tabla-amortizacion.ts' $componente -Force
Remove-Item 'src/app/features/prestamos/data/amortizacion.calculos.ts' -ErrorAction SilentlyContinue
Write-Output 'Restaurado: componente original y amortizacion.calculos.ts eliminado.'
