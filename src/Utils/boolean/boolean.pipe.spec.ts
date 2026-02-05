import { BadRequestException } from '@nestjs/common';

import { BooleanPipe } from './boolean.pipe';

describe('BooleanPipe', () => {
  let booleanPipe: BooleanPipe;

  beforeEach(() => {
    booleanPipe = new BooleanPipe();
  });

  it('should return undefined for undefined input', () => {
    expect(booleanPipe.transform(undefined)).toBeUndefined();
  });

  it('should return undefined for null input', () => {
    expect(booleanPipe.transform(null)).toBeUndefined();
  });

  it('should return true for boolean true input', () => {
    expect(booleanPipe.transform(true)).toBe(true);
  });

  it('should return false for boolean false input', () => {
    expect(booleanPipe.transform(false)).toBe(false);
  });

  it('should return true for string "true" input (case insensitive)', () => {
    expect(booleanPipe.transform('true')).toBe(true);
    expect(booleanPipe.transform('TRUE')).toBe(true);
    expect(booleanPipe.transform('True')).toBe(true);
  });

  it('should return false for string "false" input (case insensitive)', () => {
    expect(booleanPipe.transform('false')).toBe(false);
    expect(booleanPipe.transform('FALSE')).toBe(false);
    expect(booleanPipe.transform('False')).toBe(false);
  });

  it('should throw BadRequestException for non-boolean string input', () => {
    expect(() => booleanPipe.transform('yes')).toThrow(BadRequestException);
    expect(() => booleanPipe.transform('no')).toThrow(BadRequestException);
  });

  it('should throw BadRequestException for number input', () => {
    expect(() => booleanPipe.transform(1)).toThrow(BadRequestException);
    expect(() => booleanPipe.transform(0)).toThrow(BadRequestException);
  });

  it('should throw BadRequestException for object input', () => {
    expect(() => booleanPipe.transform({})).toThrow(BadRequestException);
    expect(() => booleanPipe.transform([])).toThrow(BadRequestException);
  });
});
