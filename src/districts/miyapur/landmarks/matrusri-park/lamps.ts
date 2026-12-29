import type { Lamp } from '../../../../props/lightgrid.ts'

// No lamp can be seen on this ground, so it stays dark at night.
export function lamps():Lamp[]{ return [] }
