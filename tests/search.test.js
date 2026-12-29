const { escapeRegex, readText, readPrice, readSort } = require('../utils/search');

describe('readPrice',()=>{
    test('turns a number typed in the form to be a real number',()=>{
        expect(readPrice('25')).toBe(25);
    });
    //test 2
    test('allows 0 so "Max $0" works',()=>{
        expect(readPrice('0')).toBe(0);
    });
    //test 3
    test('ignores an empty field',()=>{
        expect(readPrice('')).toBeNull();
        expect(readPrice('  ')).toBeNull();
    });
    //test 5
    test('ignores negative words and numbers',()=>{
        expect(readPrice('cheap')).toBeNull();
        expect(readPrice('-5')).toBeNull();
    })
    //test 6
      test('ignores anything that is not text, like an injected object', () => {
        expect(readPrice({ $gt: '' })).toBeNull();
        expect(readPrice(['10', '20'])).toBeNull();
    });
})

describe('readText', () => {
    test('trims spaces', () => {
        expect(readText('  Accra  ')).toBe('Accra');
    });
    test('cuts very long searches to 50 characters', () => {
        expect(readText('a'.repeat(200))).toHaveLength(50);
    });
    test('gives an empty string for anything that is not text', () => {
        expect(readText(undefined)).toBe('');
        expect(readText(['a', 'b'])).toBe('');
    });
});

describe('escapeRegex', () => {
    test('makes special characters plain', () => {
        expect(escapeRegex('a.b*c')).toBe('a\\.b\\*c');
    });
    test('the escaped text only matches itself', () => {
        const pattern = new RegExp(escapeRegex('.*'));
        expect(pattern.test('.*')).toBe(true);
        expect(pattern.test('anything')).toBe(false);
    });
});

describe('readSort', () => {
    test('accepts a sort from the whitelist', () => {
        expect(readSort('priceLow')).toBe('priceLow');
    });
    test('falls back to newest for unknown values', () => {
        expect(readSort('dropDatabase')).toBe('newest');
        expect(readSort(undefined)).toBe('newest');
    });
    test('is not fooled by built-in object names', () => {
        expect(readSort('constructor')).toBe('newest');
        expect(readSort('toString')).toBe('newest');
    });
});