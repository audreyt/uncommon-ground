# Who has a reply, what each question did, and when may two shores be said to agree?
#
# LAWS.bend says what this file promises. This file only says how.
# It reads no text for its meaning. receipt.mjs hands in who asked, who stands where
# and what is written to whom. The page counts itself with the same code.

import Base

# ---------------------------------------------------------------------------
# Who is there, who is missing, who is there twice
# ---------------------------------------------------------------------------

def has(ids: List<&2, String>, +id: String) -> Bool:
  match ids:
    case Nil{}:
      False{}
    case Con{it, more}:
      Bool.or(String.eq(it, id), has(more, id))

def unless(settled: Bool, id: String, more: List<&2, String>) -> List<&2, String>:
  match settled:
    case True{}:
      more
    case False{}:
      Con{id, more}

# Those who are not among the others.
def missing(ids: List<&2, String>, +among: List<&2, String>) -> List<&2, String>:
  match ids:
    case Nil{}:
      Nil{}
    case Con{+id, more}:
      unless(has(among, id), id, missing(more, among))

# Those who come again later in the list.
def twice(ids: List<&2, String>) -> List<&2, String>:
  match ids:
    case Nil{}:
      Nil{}
    case Con{+id, +more}:
      unless(Bool.not(has(more, id)), id, twice(more))

def none(ids: List<&2, String>) -> Bool:
  List.is_empty(&2, String, ids)

# ---------------------------------------------------------------------------
# Who has a reply
# ---------------------------------------------------------------------------

type Reply is Data:
  Reply{to: String, words: String}

# Everybody to whom something is written. A blank reply is none.
def answered(replies: List<&2, Reply>) -> List<&2, String>:
  match replies:
    case Nil{}:
      Nil{}
    case Con{Reply{to, words}, more}:
      unless(String.is_empty(words), to, answered(more))

def addressed(replies: List<&2, Reply>) -> List<&2, String>:
  match replies:
    case Nil{}:
      Nil{}
    case Con{Reply{to, words}, more}:
      Con{to, addressed(more)}

def left_behind(asked: List<&2, String>, replies: List<&2, Reply>) -> List<&2, String>:
  missing(asked, answered(replies))

# Everybody who asked has one place and one reply, and nobody else has any.
def closed(+asked: List<&2, String>, +placed: List<&2, String>, +replies: List<&2, Reply>) -> Bool:
  Bool.and(none(left_behind(asked, replies)),
    Bool.and(none(missing(asked, placed)),
      Bool.and(none(missing(placed, asked)),
        Bool.and(none(missing(addressed(replies), asked)),
          Bool.and(none(twice(asked)),
            Bool.and(none(twice(placed)), none(twice(addressed(replies)))))))))

# ---------------------------------------------------------------------------
# What a question did
# ---------------------------------------------------------------------------

type Role is Data:
  Crystalliser{}   # its beat was built on it
  Bridge{}         # it stands on one shore of a bridge
  Keeper{}         # it stands alone, or was singled out as the only one of its kind
  Chorus{}         # one of several in its beat

def role(+id: String, leads: List<&2, String>, shores: List<&2, String>, alone: List<&2, String>) -> Role:
  Bool.pick(Role, has(leads, id), Crystalliser{},
    Bool.pick(Role, has(shores, id), Bridge{},
      Bool.pick(Role, has(alone, id), Keeper{}, Chorus{})))

# ---------------------------------------------------------------------------
# Bridges
# ---------------------------------------------------------------------------

type Standing is Data:
  OneShore{}       # this is no bridge
  Offered{}        # a sentence is offered to both shores
  Fell{}           # one shore was asked, and most of it did not agree
  Uncommon{}       # people who disagree agree on this sentence

def shared(ids: List<&2, String>, +others: List<&2, String>) -> List<&2, String>:
  match ids:
    case Nil{}:
      Nil{}
    case Con{+id, more}:
      unless(Bool.not(has(others, id)), id, shared(more, others))

def two_shores(+here: List<&2, String>, +there: List<&2, String>) -> Bool:
  Bool.and(Bool.not(none(here)), Bool.and(Bool.not(none(there)), none(shared(here, there))))

# How many on one shore agreed, and how many answered at all.
type Count is Data:
  Count{yes: Nat, all: Nat}

def heard(c: Count) -> Bool:
  match c:
    case Count{yes, all}:
      Nat.is_le(5n, all)

# At least five answers, and at least three in five agree. Nobody can agree without having answered.
def agrees(c: Count) -> Bool:
  match c:
    case Count{+yes, +all}:
      Bool.and(Nat.is_le(5n, all), Bool.and(Nat.is_le(yes, all), Nat.is_le(Nat.mul(all, 3n), Nat.mul(yes, 5n))))

def refuses(+c: Count) -> Bool:
  Bool.and(heard(c), Bool.not(agrees(c)))

# `says` is the sentence on the page, `put` the sentence that people were asked about.
def standing(here: List<&2, String>, there: List<&2, String>, says: String, +put: String, +one: Count, +other: Count) -> Standing:
  Bool.pick(Standing, two_shores(here, there),
    Bool.pick(Standing, Bool.and(String.eq(says, put), Bool.not(String.is_empty(put))),
      Bool.pick(Standing, Bool.and(agrees(one), agrees(other)), Uncommon{},
        Bool.pick(Standing, Bool.or(refuses(one), refuses(other)), Fell{}, Offered{})),
      Offered{}),
    OneShore{})
