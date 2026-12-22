/**
 * Compile-time check: every locale's messages have the same shape as `en.json`.
 * Nothing imports this file; it exists only for the type checker.
 */
import type en from '../../messages/en.json';
import ru from '../../messages/ru.json';
import uk from '../../messages/uk.json';

ru satisfies typeof en;
uk satisfies typeof en;
