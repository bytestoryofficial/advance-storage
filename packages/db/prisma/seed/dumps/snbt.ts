// ============================================ TYPES ============================================

/** A parsed SNBT value. Numbers lose their type suffix (`1b`, `2.5f`), which the seed never needs. */
export type TSnbt = string | number | boolean | TSnbt[] | ISnbtCompound;

export interface ISnbtCompound {
  [key: string]: TSnbt;
}

/** A `/give` command split into the item id and its data components. */
export interface IGiveCommand {
  itemId: string;
  components: ISnbtCompound;
}

// ============================================ CONSTANTS ============================================

/** Characters allowed in an unquoted SNBT string or key. */
const UNQUOTED_CHAR: RegExp = /[0-9A-Za-z_\-.+]/;

/** Characters allowed in a component key, e.g. `minecraft:custom_data` or `!minecraft:lore`. */
const COMPONENT_KEY_CHAR: RegExp = /[0-9a-z_\-.:/!]/;

/** An unquoted number with an optional type suffix: `6`, `0b`, `1017.0f`, `-2L`. */
const NUMBER: RegExp = /^[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?[bslfd]?$/i;

/** The prefix of a typed array, e.g. `[I; 1, 2]`. */
const TYPED_ARRAY_PREFIX: RegExp = /^[BIL];/;

/** `/give <target> ` before the item id; the leading slash is optional. */
const GIVE_PREFIX: RegExp = /^\/?give\s+\S+\s+/;

// ============================================ ERRORS ============================================

export class SnbtSyntaxError extends Error {
  constructor(message: string, position: number) {
    super(`${message} at position ${position}`);
    this.name = 'SnbtSyntaxError';
  }
}

// ============================================ READER ============================================

/**
 * A small recursive-descent reader for the SNBT that Minecraft prints in `/give` commands.
 * Handles compounds, lists, typed arrays, quoted (with escapes) and unquoted strings, and numbers.
 */
class SnbtReader {
  private position: number = 0;

  constructor(private readonly source: string) {}

  get isDone(): boolean {
    this.skipWhitespace();
    return this.position >= this.source.length;
  }

  peek(): string {
    return this.source[this.position] ?? '';
  }

  next(): string {
    const char: string | undefined = this.source[this.position];

    if (char === undefined) throw new SnbtSyntaxError('Unexpected end of input', this.position);

    this.position += 1;
    return char;
  }

  expect(char: string): void {
    this.skipWhitespace();
    const actual: string = this.next();

    if (actual !== char) {
      throw new SnbtSyntaxError(`Expected "${char}", got "${actual}"`, this.position - 1);
    }
  }

  skipWhitespace(): void {
    while (/\s/.test(this.peek())) this.position += 1;
  }

  /** Consumes `char` if it's next (after whitespace). */
  accept(char: string): boolean {
    this.skipWhitespace();

    if (this.peek() !== char) return false;

    this.position += 1;
    return true;
  }

  readWhile(pattern: RegExp): string {
    const start: number = this.position;

    while (this.position < this.source.length && pattern.test(this.peek())) this.position += 1;

    return this.source.slice(start, this.position);
  }

  readQuoted(): string {
    const quote: string = this.next();
    let result: string = '';

    for (;;) {
      const char: string = this.next();

      if (char === '\\') result += this.next();
      else if (char === quote) return result;
      else result += char;
    }
  }

  readKey(): string {
    this.skipWhitespace();
    const char: string = this.peek();

    if (char === '"' || char === "'") return this.readQuoted();

    const key: string = this.readWhile(UNQUOTED_CHAR);

    if (!key) throw new SnbtSyntaxError(`Expected a key, got "${char}"`, this.position);

    return key;
  }

  readValue(): TSnbt {
    this.skipWhitespace();
    const char: string = this.peek();

    if (char === '{') return this.readCompound();
    if (char === '[') return this.readList();
    if (char === '"' || char === "'") return this.readQuoted();

    const token: string = this.readWhile(UNQUOTED_CHAR);

    if (!token) throw new SnbtSyntaxError(`Unexpected "${char}"`, this.position);
    if (token === 'true') return true;
    if (token === 'false') return false;
    if (NUMBER.test(token)) return Number(token.replace(/[bslfd]$/i, ''));

    return token;
  }

  readCompound(): ISnbtCompound {
    this.expect('{');
    const compound: ISnbtCompound = {};

    if (this.accept('}')) return compound;

    do {
      const key: string = this.readKey();
      this.expect(':');
      compound[key] = this.readValue();
    } while (this.accept(','));

    this.expect('}');
    return compound;
  }

  readList(): TSnbt[] {
    this.expect('[');
    this.skipWhitespace();

    if (TYPED_ARRAY_PREFIX.test(this.source.slice(this.position, this.position + 2))) {
      this.position += 2;
    }

    const list: TSnbt[] = [];

    if (this.accept(']')) return list;

    do {
      list.push(this.readValue());
    } while (this.accept(','));

    this.expect(']');
    return list;
  }

  readComponentKey(): string {
    this.skipWhitespace();
    const key: string = this.readWhile(COMPONENT_KEY_CHAR);

    if (!key) throw new SnbtSyntaxError('Expected a component key', this.position);

    return key;
  }
}

// ============================================ PUBLIC API ============================================

/**
 * Parses one SNBT value, e.g. `{text: "Меч", bold: 1b}`.
 *
 * @throws {SnbtSyntaxError} On malformed input or trailing characters.
 */
export const parseSnbt = (source: string): TSnbt => {
  const reader: SnbtReader = new SnbtReader(source);
  const value: TSnbt = reader.readValue();

  if (!reader.isDone) throw new SnbtSyntaxError('Unexpected trailing input', source.length);

  return value;
};

/**
 * Parses a `/give @s minecraft:item[component=value, …] [count]` command, as copied from the game
 * (e.g. by the Component Viewer mod). The trailing count, if any, is ignored.
 *
 * @throws {SnbtSyntaxError} If the line is not a `/give` command or its components are malformed.
 */
export const parseGiveCommand = (line: string): IGiveCommand => {
  const trimmed: string = line.trim();
  const prefix: RegExpExecArray | null = GIVE_PREFIX.exec(trimmed);

  if (!prefix) throw new SnbtSyntaxError('Not a /give command', 0);

  const reader: SnbtReader = new SnbtReader(trimmed.slice(prefix[0].length));
  const itemId: string = reader.readWhile(/[^\s[]/);
  const components: ISnbtCompound = {};

  if (!itemId) throw new SnbtSyntaxError('Missing item id', prefix[0].length);

  if (reader.peek() === '[') {
    reader.next();

    if (!reader.accept(']')) {
      do {
        const key: string = reader.readComponentKey();
        reader.expect('=');
        components[key] = reader.readValue();
      } while (reader.accept(','));

      reader.expect(']');
    }
  }

  return { itemId, components };
};
