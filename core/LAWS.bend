# What the receipt promises.
#
# Not promised:
# * That everybody who asked is on the list. Whoever keeps the list can leave somebody out.
# * That a reply is good, kind or true, or that it speaks of the question under which it stands.
# * That anybody has read a reply, or agrees with it.
# * That people who answered a vote speak for the others on their shore.
# * That a page is genuine. Whoever forges a page can forge its counting as well. The count finds mistakes.

import Base
import ./receipt.bend as R

# ---------------------------------------------------------------------------
# The rulers. The laws measure with these and not with the functions of the
# program: otherwise a slip in the program would bend the ruler with it.
# ---------------------------------------------------------------------------

# A list with this one somewhere in it.
def with(-A: Kind(&2), before: List<&2, A>, it: A, after: List<&2, A>) -> List<&2, A>:
  match before:
    case Nil{}:
      Con{it, after}
    case Con{b, more}:
      Con{b, with(A, more, it, after)}

# Something is written to this person.
def got(replies: List<&2, R.Reply>, +id: String) -> Bool:
  match replies:
    case Nil{}:
      False{}
    case Con{R.Reply{to, words}, more}:
      Bool.or(Bool.and(String.eq(to, id), Bool.not(String.is_empty(words))), got(more, id))

def is_crystalliser(r: R.Role) -> Bool:
  match r:
    case R.Crystalliser{}:
      True{}
    case _:
      False{}

def is_bridge(r: R.Role) -> Bool:
  match r:
    case R.Bridge{}:
      True{}
    case _:
      False{}

def is_keeper(r: R.Role) -> Bool:
  match r:
    case R.Keeper{}:
      True{}
    case _:
      False{}

def is_chorus(r: R.Role) -> Bool:
  match r:
    case R.Chorus{}:
      True{}
    case _:
      False{}

def is_uncommon(s: R.Standing) -> Bool:
  match s:
    case R.Uncommon{}:
      True{}
    case _:
      False{}

# ---------------------------------------------------------------------------
# Who is left behind
# ---------------------------------------------------------------------------

# Whoever has no reply is named, wherever they stand in the list.
law whoever_has_no_reply_is_named:
  for +before: List<&2, String>
  for +id: String
  for +after: List<&2, String>
  for +replies: List<&2, R.Reply>
  for no_reply: {got(replies, id) == False{} : Bool}
  {R.left_behind(with(String, before, id, after), replies) == with(String, R.left_behind(before, replies), id, R.left_behind(after, replies)) : List<&2, String>}

# Whoever has a reply is not.
law whoever_has_a_reply_is_not:
  for +before: List<&2, String>
  for +id: String
  for +after: List<&2, String>
  for +replies: List<&2, R.Reply>
  for a_reply: {got(replies, id) == True{} : Bool}
  {R.left_behind(with(String, before, id, after), replies) == List.append(&2, String, R.left_behind(before, replies), R.left_behind(after, replies)) : List<&2, String>}

# A blank reply is none.
law a_blank_reply_is_none:
  for +asked: List<&2, String>
  for +to: String
  for +replies: List<&2, R.Reply>
  {R.left_behind(asked, Con{R.Reply{to, ""}, replies}) == R.left_behind(asked, replies) : List<&2, String>}

# ---------------------------------------------------------------------------
# When the loop is closed
# ---------------------------------------------------------------------------

# It never closes over somebody without a reply.
law it_never_closes_over_anyone:
  for +before: List<&2, String>
  for +id: String
  for +after: List<&2, String>
  for +placed: List<&2, String>
  for +replies: List<&2, R.Reply>
  for no_reply: {got(replies, id) == False{} : Bool}
  {R.closed(with(String, before, id, after), placed, replies) == False{} : Bool}

# Nor over somebody who asked and has no place in the talk.
law everybody_has_a_place:
  for +before: List<&2, String>
  for +id: String
  for +after: List<&2, String>
  for +placed: List<&2, String>
  for +replies: List<&2, R.Reply>
  for no_place: {R.has(placed, id) == False{} : Bool}
  {R.closed(with(String, before, id, after), placed, replies) == False{} : Bool}

# Nobody stands in the talk who is not on the list: a withdrawn question is gone from everywhere.
law nobody_stands_there_unasked:
  for +asked: List<&2, String>
  for +before: List<&2, String>
  for +id: String
  for +after: List<&2, String>
  for +replies: List<&2, R.Reply>
  for not_asked: {R.has(asked, id) == False{} : Bool}
  {R.closed(asked, with(String, before, id, after), replies) == False{} : Bool}

# And nobody gets a reply who is not on the list.
law no_reply_goes_astray:
  for +asked: List<&2, String>
  for +placed: List<&2, String>
  for +before: List<&2, R.Reply>
  for +id: String
  for +words: String
  for +after: List<&2, R.Reply>
  for not_asked: {R.has(asked, id) == False{} : Bool}
  {R.closed(asked, placed, with(R.Reply, before, R.Reply{id, words}, after)) == False{} : Bool}

# Two questions under one name would hide each other.
law no_name_is_given_twice:
  for +before: List<&2, String>
  for +id: String
  for +between: List<&2, String>
  for +after: List<&2, String>
  for +placed: List<&2, String>
  for +replies: List<&2, R.Reply>
  for itself: {String.eq(id, id) == True{} : Bool}
  {R.closed(with(String, before, id, with(String, between, id, after)), placed, replies) == False{} : Bool}

# Nobody counts in two places.
law nobody_counts_twice:
  for +asked: List<&2, String>
  for +before: List<&2, String>
  for +id: String
  for +between: List<&2, String>
  for +after: List<&2, String>
  for +replies: List<&2, R.Reply>
  for itself: {String.eq(id, id) == True{} : Bool}
  {R.closed(asked, with(String, before, id, with(String, between, id, after)), replies) == False{} : Bool}

# Nobody gets two replies, of which one would hide the other.
law nobody_gets_two_replies:
  for +asked: List<&2, String>
  for +placed: List<&2, String>
  for +before: List<&2, R.Reply>
  for +id: String
  for +one: String
  for +between: List<&2, R.Reply>
  for +other: String
  for +after: List<&2, R.Reply>
  for itself: {String.eq(id, id) == True{} : Bool}
  {R.closed(asked, placed, with(R.Reply, before, R.Reply{id, one}, with(R.Reply, between, R.Reply{id, other}, after))) == False{} : Bool}

# When nothing is open it closes: no other condition is hidden here.
law nothing_else_keeps_it_open:
  for +asked: List<&2, String>
  for +placed: List<&2, String>
  for +replies: List<&2, R.Reply>
  for nobody_left: {R.left_behind(asked, replies) == Nil{} : List<&2, String>}
  for all_placed: {R.missing(asked, placed) == Nil{} : List<&2, String>}
  for no_stranger: {R.missing(placed, asked) == Nil{} : List<&2, String>}
  for none_astray: {R.missing(R.addressed(replies), asked) == Nil{} : List<&2, String>}
  for one_name: {R.twice(asked) == Nil{} : List<&2, String>}
  for one_place: {R.twice(placed) == Nil{} : List<&2, String>}
  for one_reply: {R.twice(R.addressed(replies)) == Nil{} : List<&2, String>}
  {R.closed(asked, placed, replies) == True{} : Bool}

# ---------------------------------------------------------------------------
# What a question did
# ---------------------------------------------------------------------------

# Only the question on which a beat was built is told so.
law only_a_lead_crystallises:
  for +id: String
  for +leads: List<&2, String>
  for +shores: List<&2, String>
  for +alone: List<&2, String>
  for no_lead: {R.has(leads, id) == False{} : Bool}
  {is_crystalliser(R.role(id, leads, shores, alone)) == False{} : Bool}

# Only a question on a shore is told that it is part of a bridge.
law only_a_shore_bridges:
  for +id: String
  for +leads: List<&2, String>
  for +shores: List<&2, String>
  for +alone: List<&2, String>
  for no_shore: {R.has(shores, id) == False{} : Bool}
  {is_bridge(R.role(id, leads, shores, alone)) == False{} : Bool}

# Nobody who asked alone is told that many asked the same.
law nobody_alone_is_a_chorus:
  for +id: String
  for +leads: List<&2, String>
  for +shores: List<&2, String>
  for +alone: List<&2, String>
  for is_alone: {R.has(alone, id) == True{} : Bool}
  {is_chorus(R.role(id, leads, shores, alone)) == False{} : Bool}

# And nobody in company is told that they asked alone.
law only_the_alone_keep:
  for +id: String
  for +leads: List<&2, String>
  for +shores: List<&2, String>
  for +alone: List<&2, String>
  for in_company: {R.has(alone, id) == False{} : Bool}
  {is_keeper(R.role(id, leads, shores, alone)) == False{} : Bool}

# ---------------------------------------------------------------------------
# When it is uncommon ground
# ---------------------------------------------------------------------------

# A bridge with nobody on one shore is none.
law a_bridge_needs_this_shore:
  for +there: List<&2, String>
  for +says: String
  for +put: String
  for +one: R.Count
  for +other: R.Count
  {R.standing(Nil{}, there, says, put, one, other) == R.OneShore{} : R.Standing}

law a_bridge_needs_that_shore:
  for +here: List<&2, String>
  for +says: String
  for +put: String
  for +one: R.Count
  for +other: R.Count
  {R.standing(here, Nil{}, says, put, one, other) == R.OneShore{} : R.Standing}

# Nor is one with the same person on both.
law nobody_stands_on_both_shores:
  for +before: List<&2, String>
  for +id: String
  for +after: List<&2, String>
  for +there: List<&2, String>
  for +says: String
  for +put: String
  for +one: R.Count
  for +other: R.Count
  for on_both: {R.has(there, id) == True{} : Bool}
  {R.standing(with(String, before, id, after), there, says, put, one, other) == R.OneShore{} : R.Standing}

# No crowd on one shore makes up for the other, however large it is.
law no_crowd_carries_the_other_shore:
  for +here: List<&2, String>
  for +there: List<&2, String>
  for +says: String
  for +put: String
  for +crowd: R.Count
  for +other: R.Count
  for not_agreed: {R.agrees(other) == False{} : Bool}
  {is_uncommon(R.standing(here, there, says, put, crowd, other)) == False{} : Bool}

# Both shores weigh the same.
law both_shores_weigh_the_same:
  for +here: List<&2, String>
  for +there: List<&2, String>
  for +says: String
  for +put: String
  for +one: R.Count
  for +other: R.Count
  {is_uncommon(R.standing(here, there, says, put, one, other)) == is_uncommon(R.standing(here, there, says, put, other, one)) : Bool}

# A vote counts for the sentence that people saw. Change the sentence, and nobody has agreed yet.
law a_vote_is_for_one_sentence:
  for +here: List<&2, String>
  for +there: List<&2, String>
  for +says: String
  for +put: String
  for +one: R.Count
  for +other: R.Count
  for another: {String.eq(says, put) == False{} : Bool}
  {is_uncommon(R.standing(here, there, says, put, one, other)) == False{} : Bool}

# When both shores agree on that sentence, it is uncommon ground.
law both_shores_make_it:
  for +here: List<&2, String>
  for +there: List<&2, String>
  for +says: String
  for +put: String
  for +one: R.Count
  for +other: R.Count
  for shores: {R.two_shores(here, there) == True{} : Bool}
  for this_one: {String.eq(says, put) == True{} : Bool}
  for some_words: {String.is_empty(put) == False{} : Bool}
  for one_agrees: {R.agrees(one) == True{} : Bool}
  for other_agrees: {R.agrees(other) == True{} : Bool}
  {R.standing(here, there, says, put, one, other) == R.Uncommon{} : R.Standing}

# Four answers are too few, even if all four agree.
law four_answers_are_too_few:
  for +yes: Nat
  {R.agrees(R.Count{yes, 4n}) == False{} : Bool}

# More people cannot agree than have answered.
law nobody_agrees_without_an_answer:
  for +yes: Nat
  for +all: Nat
  for too_many: {Nat.is_le(yes, all) == False{} : Bool}
  {R.agrees(R.Count{yes, all}) == False{} : Bool}

# Three in five agree, and two in five do not.
law three_in_five_agree:
  {R.agrees(R.Count{3n, 5n}) == True{} : Bool}

law two_in_five_do_not:
  {R.agrees(R.Count{2n, 5n}) == False{} : Bool}
