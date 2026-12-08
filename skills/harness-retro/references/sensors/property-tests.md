# Property-based tests

Slug: `property-tests`.

## What it is

Tests that state a rule which must hold for every input, and let a library generate hundreds of inputs to try to break it, shrinking any failure to the smallest failing case. Common properties are a round trip (`decode(encode(x)) == x`) and an invariant (a total is never negative, money splits always add up to the whole). Any ecosystem's property-testing library counts.

## Why it matters

An agent writing both the code and the tests tends to think of the same cases twice. Parsers, serializers, money and data transforms break on the inputs nobody wrote down (empty strings, unicode, huge numbers, rounding at the edge), and a property test finds those for free.

This check is `n-a` when the only transforms read files the team writes by hand (blog frontmatter, a talks list, config), because nobody feeds them hostile or odd input. It applies once a parser, serializer, money or math function takes input from users or other systems.

## How to check

Search the tests for the libraries: `fc.assert` or `fast-check` imports (JS/TS), `@given` from `hypothesis` (Python), `@Property` (jqwik, Java), `proptest!` or quickcheck (Rust), gopter or `rapid.Check` (Go), FsCheck `Prop.ForAll` (.NET, F#), PropEr or StreamData (Erlang, Elixir). Then check that the code that most needs it (parsers, serializers, money, math, transforms) is covered.

- present: property tests cover the parsers, serializers, money or transform code in the repo, and run with the normal test suite.
- weak: the library is installed but used in one or two places, not on the code that needs it most, or the property tests are excluded from the normal test run.
- missing: the repo has that kind of code and no property test of any kind.

## How to add or fix

Pick the two or three functions where a wrong edge case would cost the most. Write one round-trip or invariant property for each. Examples:

```ts
import fc from 'fast-check';

fc.assert(fc.property(fc.string(), (s) => decode(encode(s)) === s));
```

```python
from hypothesis import given, strategies as st

@given(st.lists(st.integers()))
def test_split_adds_up(amounts):
    assert sum(split(amounts, parts=3)) == sum(amounts)
```

Keep them in the normal test suite so the check command runs them. Add one line to the instruction file: new parsers, serializers and money code get a property test next to the example tests.

## How to verify

Run the suite: the properties pass. Then plant a bug (for example drop the last character in `encode`) and confirm the property fails with a small, shrunk example.

## If declined

The user accepts that edge cases in parsing, money and data code are tested only where someone thought to write them down.
