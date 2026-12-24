import Base
import ./receipt.bend as R
import ./LAWS.bend as L

# ---------------------------------------------------------------------------
# Truth values
# ---------------------------------------------------------------------------

def and_no(b: Bool) -> {Bool.and(b, False{}) == False{} : Bool}:
  match b:
    case True{}:
      {==}
    case False{}:
      {==}

def and_yes(b: Bool) -> {Bool.and(b, True{}) == b : Bool}:
  match b:
    case True{}:
      {==}
    case False{}:
      {==}

def or_yes(b: Bool) -> {Bool.or(b, True{}) == True{} : Bool}:
  match b:
    case True{}:
      {==}
    case False{}:
      {==}

def and_turns(+a: Bool, +b: Bool) -> {Bool.and(a, b) == Bool.and(b, a) : Bool}:
  match a:
    case True{}:
      Equal.sym(Bool, Bool.and(b, True{}), b, and_yes(b))
    case False{}:
      Equal.sym(Bool, Bool.and(b, False{}), False{}, and_no(b))

# ---------------------------------------------------------------------------
# One among many
# ---------------------------------------------------------------------------

def none_with(xs: List<&2, String>, +id: String, +ys: List<&2, String>) -> {R.none(L.with(String, xs, id, ys)) == False{} : Bool}:
  match xs:
    case Nil{}:
      {==}
    case Con{x, more}:
      {==}

def has_with(xs: List<&2, String>, +id: String, +ys: List<&2, String>, +e: {String.eq(id, id) == True{} : Bool}) -> {R.has(L.with(String, xs, id, ys), id) == True{} : Bool}:
  match xs:
    case Nil{}:
      %Equal.sym(Bool, String.eq(id, id), True{}, e) : {Bool.or(_, R.has(ys, id)) == True{} : Bool}
      {==}
    case Con{+x, +more}:
      %Equal.sym(Bool, R.has(L.with(String, more, id, ys), id), True{}, has_with(more, id, ys, e)) : {Bool.or(String.eq(x, id), _) == True{} : Bool}
      or_yes(String.eq(x, id))

def unless_with(settled: Bool, +x: String, +xs: List<&2, String>, +id: String, +ys: List<&2, String>) -> {R.unless(settled, x, L.with(String, xs, id, ys)) == L.with(String, R.unless(settled, x, xs), id, ys) : List<&2, String>}:
  match settled:
    case True{}:
      {==}
    case False{}:
      {==}

def unless_append(settled: Bool, +x: String, +xs: List<&2, String>, +ys: List<&2, String>) -> {R.unless(settled, x, List.append(&2, String, xs, ys)) == List.append(&2, String, R.unless(settled, x, xs), ys) : List<&2, String>}:
  match settled:
    case True{}:
      {==}
    case False{}:
      {==}

def unless_some(settled: Bool, +x: String, +xs: List<&2, String>, e: {R.none(xs) == False{} : Bool}) -> {R.none(R.unless(settled, x, xs)) == False{} : Bool}:
  match settled:
    case True{}:
      e
    case False{}:
      {==}

# Whoever is missing stands among the missing, at their place.
def missing_one(before: List<&2, String>, +id: String, +after: List<&2, String>, +among: List<&2, String>, +e: {R.has(among, id) == False{} : Bool})
    -> {R.missing(L.with(String, before, id, after), among) == L.with(String, R.missing(before, among), id, R.missing(after, among)) : List<&2, String>}:
  match before:
    case Nil{}:
      %Equal.sym(Bool, R.has(among, id), False{}, e) : {R.unless(_, id, R.missing(after, among)) == Con{id, R.missing(after, among)} : List<&2, String>}
      {==}
    case Con{+b, +more}:
      %Equal.sym(List<&2, String>, R.missing(L.with(String, more, id, after), among), L.with(String, R.missing(more, among), id, R.missing(after, among)), missing_one(more, id, after, among, e))
        : {R.unless(R.has(among, b), b, _) == L.with(String, R.unless(R.has(among, b), b, R.missing(more, among)), id, R.missing(after, among)) : List<&2, String>}
      unless_with(R.has(among, b), b, R.missing(more, among), id, R.missing(after, among))

def missing_none(before: List<&2, String>, +id: String, +after: List<&2, String>, +among: List<&2, String>, +e: {R.has(among, id) == True{} : Bool})
    -> {R.missing(L.with(String, before, id, after), among) == List.append(&2, String, R.missing(before, among), R.missing(after, among)) : List<&2, String>}:
  match before:
    case Nil{}:
      %Equal.sym(Bool, R.has(among, id), True{}, e) : {R.unless(_, id, R.missing(after, among)) == R.missing(after, among) : List<&2, String>}
      {==}
    case Con{+b, +more}:
      %Equal.sym(List<&2, String>, R.missing(L.with(String, more, id, after), among), List.append(&2, String, R.missing(more, among), R.missing(after, among)), missing_none(more, id, after, among, e))
        : {R.unless(R.has(among, b), b, _) == List.append(&2, String, R.unless(R.has(among, b), b, R.missing(more, among)), R.missing(after, among)) : List<&2, String>}
      unless_append(R.has(among, b), b, R.missing(more, among), R.missing(after, among))

def missing_some(+before: List<&2, String>, +id: String, +after: List<&2, String>, +among: List<&2, String>, e: {R.has(among, id) == False{} : Bool}) -> {R.none(R.missing(L.with(String, before, id, after), among)) == False{} : Bool}:
  %Equal.sym(List<&2, String>, R.missing(L.with(String, before, id, after), among), L.with(String, R.missing(before, among), id, R.missing(after, among)), missing_one(before, id, after, among, e)) : {R.none(_) == False{} : Bool}
  none_with(R.missing(before, among), id, R.missing(after, among))

def twice_some(before: List<&2, String>, +id: String, +between: List<&2, String>, +after: List<&2, String>, +e: {String.eq(id, id) == True{} : Bool}) -> {R.none(R.twice(L.with(String, before, id, L.with(String, between, id, after)))) == False{} : Bool}:
  match before:
    case Nil{}:
      %Equal.sym(Bool, R.has(L.with(String, between, id, after), id), True{}, has_with(between, id, after, e)) : {R.none(R.unless(Bool.not(_), id, R.twice(L.with(String, between, id, after)))) == False{} : Bool}
      {==}
    case Con{+b, +more}:
      unless_some(Bool.not(R.has(L.with(String, more, id, L.with(String, between, id, after)), b)), b, R.twice(L.with(String, more, id, L.with(String, between, id, after))), twice_some(more, id, between, after, e))

def shared_some(before: List<&2, String>, +id: String, +after: List<&2, String>, +there: List<&2, String>, +e: {R.has(there, id) == True{} : Bool}) -> {R.none(R.shared(L.with(String, before, id, after), there)) == False{} : Bool}:
  match before:
    case Nil{}:
      %Equal.sym(Bool, R.has(there, id), True{}, e) : {R.none(R.unless(Bool.not(_), id, R.shared(after, there))) == False{} : Bool}
      {==}
    case Con{+b, +more}:
      unless_some(Bool.not(R.has(there, b)), b, R.shared(L.with(String, more, id, after), there), shared_some(more, id, after, there, e))

# ---------------------------------------------------------------------------
# The program and the ruler agree on who got a reply
# ---------------------------------------------------------------------------

def one_reply(blank: Bool, +to: String, +id: String, +more: List<&2, String>) -> {R.has(R.unless(blank, to, more), id) == Bool.or(Bool.and(String.eq(to, id), Bool.not(blank)), R.has(more, id)) : Bool}:
  match blank:
    case True{}:
      %Equal.sym(Bool, Bool.and(String.eq(to, id), False{}), False{}, and_no(String.eq(to, id))) : {R.has(more, id) == Bool.or(_, R.has(more, id)) : Bool}
      {==}
    case False{}:
      %Equal.sym(Bool, Bool.and(String.eq(to, id), True{}), String.eq(to, id), and_yes(String.eq(to, id))) : {Bool.or(String.eq(to, id), R.has(more, id)) == Bool.or(_, R.has(more, id)) : Bool}
      {==}

def as_got(replies: List<&2, R.Reply>, +id: String) -> {R.has(R.answered(replies), id) == L.got(replies, id) : Bool}:
  match replies:
    case Nil{}:
      {==}
    case Con{R.Reply{+to, +words}, +more}:
      %as_got(more, id) : {R.has(R.unless(String.is_empty(words), to, R.answered(more)), id) == Bool.or(Bool.and(String.eq(to, id), Bool.not(String.is_empty(words))), _) : Bool}
      one_reply(String.is_empty(words), to, id, R.answered(more))

def ruled(+replies: List<&2, R.Reply>, +id: String, +v: Bool, e: {L.got(replies, id) == v : Bool}) -> {R.has(R.answered(replies), id) == v : Bool}:
  %Equal.sym(Bool, R.has(R.answered(replies), id), L.got(replies, id), as_got(replies, id)) : {_ == v : Bool}
  e

def L.whoever_has_no_reply_is_named(before, id, after, replies, no_reply):
  missing_one(before, id, after, R.answered(replies), ruled(replies, id, False{}, no_reply))

def L.whoever_has_a_reply_is_not(before, id, after, replies, a_reply):
  missing_none(before, id, after, R.answered(replies), ruled(replies, id, True{}, a_reply))

def L.a_blank_reply_is_none(asked, to, replies):
  {==}

# ---------------------------------------------------------------------------
# One open question keeps the loop open
# ---------------------------------------------------------------------------

def first(+a: Bool, +b: Bool, e: {a == False{} : Bool}) -> {Bool.and(a, b) == False{} : Bool}:
  %Equal.sym(Bool, a, False{}, e) : {Bool.and(_, b) == False{} : Bool}
  {==}

def later(+a: Bool, +b: Bool, e: {b == False{} : Bool}) -> {Bool.and(a, b) == False{} : Bool}:
  %Equal.sym(Bool, b, False{}, e) : {Bool.and(a, _) == False{} : Bool}
  and_no(a)

# The conditions of `closed`, from the last to the second.
def from7(+replies: List<&2, R.Reply>) -> Bool:
  R.none(R.twice(R.addressed(replies)))

def from6(+placed: List<&2, String>, +replies: List<&2, R.Reply>) -> Bool:
  Bool.and(R.none(R.twice(placed)), from7(replies))

def from5(+asked: List<&2, String>, +placed: List<&2, String>, +replies: List<&2, R.Reply>) -> Bool:
  Bool.and(R.none(R.twice(asked)), from6(placed, replies))

def from4(+asked: List<&2, String>, +placed: List<&2, String>, +replies: List<&2, R.Reply>) -> Bool:
  Bool.and(R.none(R.missing(R.addressed(replies), asked)), from5(asked, placed, replies))

def from3(+asked: List<&2, String>, +placed: List<&2, String>, +replies: List<&2, R.Reply>) -> Bool:
  Bool.and(R.none(R.missing(placed, asked)), from4(asked, placed, replies))

def from2(+asked: List<&2, String>, +placed: List<&2, String>, +replies: List<&2, R.Reply>) -> Bool:
  Bool.and(R.none(R.missing(asked, placed)), from3(asked, placed, replies))

def open2(+asked: List<&2, String>, +placed: List<&2, String>, +replies: List<&2, R.Reply>, e: {from2(asked, placed, replies) == False{} : Bool}) -> {R.closed(asked, placed, replies) == False{} : Bool}:
  later(R.none(R.left_behind(asked, replies)), from2(asked, placed, replies), e)

def open3(+asked: List<&2, String>, +placed: List<&2, String>, +replies: List<&2, R.Reply>, e: {from3(asked, placed, replies) == False{} : Bool}) -> {R.closed(asked, placed, replies) == False{} : Bool}:
  open2(asked, placed, replies, later(R.none(R.missing(asked, placed)), from3(asked, placed, replies), e))

def open4(+asked: List<&2, String>, +placed: List<&2, String>, +replies: List<&2, R.Reply>, e: {from4(asked, placed, replies) == False{} : Bool}) -> {R.closed(asked, placed, replies) == False{} : Bool}:
  open3(asked, placed, replies, later(R.none(R.missing(placed, asked)), from4(asked, placed, replies), e))

def open5(+asked: List<&2, String>, +placed: List<&2, String>, +replies: List<&2, R.Reply>, e: {from5(asked, placed, replies) == False{} : Bool}) -> {R.closed(asked, placed, replies) == False{} : Bool}:
  open4(asked, placed, replies, later(R.none(R.missing(R.addressed(replies), asked)), from5(asked, placed, replies), e))

def open6(+asked: List<&2, String>, +placed: List<&2, String>, +replies: List<&2, R.Reply>, e: {from6(placed, replies) == False{} : Bool}) -> {R.closed(asked, placed, replies) == False{} : Bool}:
  open5(asked, placed, replies, later(R.none(R.twice(asked)), from6(placed, replies), e))

def L.it_never_closes_over_anyone(before, id, after, placed, replies, no_reply):
  first(R.none(R.left_behind(L.with(String, before, id, after), replies)), from2(L.with(String, before, id, after), placed, replies),
    missing_some(before, id, after, R.answered(replies), ruled(replies, id, False{}, no_reply)))

def L.everybody_has_a_place(before, id, after, placed, replies, no_place):
  open2(L.with(String, before, id, after), placed, replies,
    first(R.none(R.missing(L.with(String, before, id, after), placed)), from3(L.with(String, before, id, after), placed, replies), missing_some(before, id, after, placed, no_place)))

def L.nobody_stands_there_unasked(asked, before, id, after, replies, not_asked):
  open3(asked, L.with(String, before, id, after), replies,
    first(R.none(R.missing(L.with(String, before, id, after), asked)), from4(asked, L.with(String, before, id, after), replies), missing_some(before, id, after, asked, not_asked)))

def address_with(before: List<&2, R.Reply>, +id: String, +words: String, +after: List<&2, R.Reply>) -> {R.addressed(L.with(R.Reply, before, R.Reply{id, words}, after)) == L.with(String, R.addressed(before), id, R.addressed(after)) : List<&2, String>}:
  match before:
    case Nil{}:
      {==}
    case Con{R.Reply{+to, w}, +more}:
      %address_with(more, id, words, after) : {Con{to, R.addressed(L.with(R.Reply, more, R.Reply{id, words}, after))} == Con{to, _} : List<&2, String>}
      {==}

def astray(+before: List<&2, R.Reply>, +id: String, +words: String, +after: List<&2, R.Reply>, +asked: List<&2, String>, e: {R.has(asked, id) == False{} : Bool}) -> {R.none(R.missing(R.addressed(L.with(R.Reply, before, R.Reply{id, words}, after)), asked)) == False{} : Bool}:
  %Equal.sym(List<&2, String>, R.addressed(L.with(R.Reply, before, R.Reply{id, words}, after)), L.with(String, R.addressed(before), id, R.addressed(after)), address_with(before, id, words, after)) : {R.none(R.missing(_, asked)) == False{} : Bool}
  missing_some(R.addressed(before), id, R.addressed(after), asked, e)

def two_replies(+before: List<&2, R.Reply>, +id: String, +one: String, +between: List<&2, R.Reply>, +other: String, +after: List<&2, R.Reply>, e: {String.eq(id, id) == True{} : Bool})
    -> {R.none(R.twice(R.addressed(L.with(R.Reply, before, R.Reply{id, one}, L.with(R.Reply, between, R.Reply{id, other}, after))))) == False{} : Bool}:
  %Equal.sym(List<&2, String>, R.addressed(L.with(R.Reply, before, R.Reply{id, one}, L.with(R.Reply, between, R.Reply{id, other}, after))), L.with(String, R.addressed(before), id, R.addressed(L.with(R.Reply, between, R.Reply{id, other}, after))), address_with(before, id, one, L.with(R.Reply, between, R.Reply{id, other}, after))) : {R.none(R.twice(_)) == False{} : Bool}
  %Equal.sym(List<&2, String>, R.addressed(L.with(R.Reply, between, R.Reply{id, other}, after)), L.with(String, R.addressed(between), id, R.addressed(after)), address_with(between, id, other, after)) : {R.none(R.twice(L.with(String, R.addressed(before), id, _))) == False{} : Bool}
  twice_some(R.addressed(before), id, R.addressed(between), R.addressed(after), e)

def L.no_reply_goes_astray(asked, placed, before, id, words, after, not_asked):
  open4(asked, placed, L.with(R.Reply, before, R.Reply{id, words}, after),
    first(R.none(R.missing(R.addressed(L.with(R.Reply, before, R.Reply{id, words}, after)), asked)), from5(asked, placed, L.with(R.Reply, before, R.Reply{id, words}, after)),
      astray(before, id, words, after, asked, not_asked)))

def L.no_name_is_given_twice(before, id, between, after, placed, replies, itself):
  open5(L.with(String, before, id, L.with(String, between, id, after)), placed, replies,
    first(R.none(R.twice(L.with(String, before, id, L.with(String, between, id, after)))), from6(placed, replies), twice_some(before, id, between, after, itself)))

def L.nobody_counts_twice(asked, before, id, between, after, replies, itself):
  open6(asked, L.with(String, before, id, L.with(String, between, id, after)), replies,
    first(R.none(R.twice(L.with(String, before, id, L.with(String, between, id, after)))), from7(replies), twice_some(before, id, between, after, itself)))

def L.nobody_gets_two_replies(asked, placed, before, id, one, between, other, after, itself):
  open6(asked, placed, L.with(R.Reply, before, R.Reply{id, one}, L.with(R.Reply, between, R.Reply{id, other}, after)),
    later(R.none(R.twice(placed)), from7(L.with(R.Reply, before, R.Reply{id, one}, L.with(R.Reply, between, R.Reply{id, other}, after))),
      two_replies(before, id, one, between, other, after, itself)))

def L.nothing_else_keeps_it_open(asked, placed, replies, nobody_left, all_placed, no_stranger, none_astray, one_name, one_place, one_reply):
  %Equal.sym(List<&2, String>, R.left_behind(asked, replies), Nil{}, nobody_left) : {Bool.and(R.none(_), from2(asked, placed, replies)) == True{} : Bool}
  %Equal.sym(List<&2, String>, R.missing(asked, placed), Nil{}, all_placed) : {Bool.and(R.none(_), from3(asked, placed, replies)) == True{} : Bool}
  %Equal.sym(List<&2, String>, R.missing(placed, asked), Nil{}, no_stranger) : {Bool.and(R.none(_), from4(asked, placed, replies)) == True{} : Bool}
  %Equal.sym(List<&2, String>, R.missing(R.addressed(replies), asked), Nil{}, none_astray) : {Bool.and(R.none(_), from5(asked, placed, replies)) == True{} : Bool}
  %Equal.sym(List<&2, String>, R.twice(asked), Nil{}, one_name) : {Bool.and(R.none(_), from6(placed, replies)) == True{} : Bool}
  %Equal.sym(List<&2, String>, R.twice(placed), Nil{}, one_place) : {Bool.and(R.none(_), from7(replies)) == True{} : Bool}
  %Equal.sym(List<&2, String>, R.twice(R.addressed(replies)), Nil{}, one_reply) : {R.none(_) == True{} : Bool}
  {==}

# ---------------------------------------------------------------------------
# What a question did
# ---------------------------------------------------------------------------

def not_built(s: Bool, k: Bool) -> {L.is_crystalliser(Bool.pick(R.Role, s, R.Bridge{}, Bool.pick(R.Role, k, R.Keeper{}, R.Chorus{}))) == False{} : Bool}:
  match s:
    case True{}:
      {==}
    case False{}:
      match k:
        case True{}:
          {==}
        case False{}:
          {==}

def not_bridging(l: Bool, k: Bool) -> {L.is_bridge(Bool.pick(R.Role, l, R.Crystalliser{}, Bool.pick(R.Role, k, R.Keeper{}, R.Chorus{}))) == False{} : Bool}:
  match l:
    case True{}:
      {==}
    case False{}:
      match k:
        case True{}:
          {==}
        case False{}:
          {==}

def not_many(l: Bool, s: Bool) -> {L.is_chorus(Bool.pick(R.Role, l, R.Crystalliser{}, Bool.pick(R.Role, s, R.Bridge{}, R.Keeper{}))) == False{} : Bool}:
  match l:
    case True{}:
      {==}
    case False{}:
      match s:
        case True{}:
          {==}
        case False{}:
          {==}

def not_lone(l: Bool, s: Bool) -> {L.is_keeper(Bool.pick(R.Role, l, R.Crystalliser{}, Bool.pick(R.Role, s, R.Bridge{}, R.Chorus{}))) == False{} : Bool}:
  match l:
    case True{}:
      {==}
    case False{}:
      match s:
        case True{}:
          {==}
        case False{}:
          {==}

def L.only_a_lead_crystallises(id, leads, shores, alone, no_lead):
  %Equal.sym(Bool, R.has(leads, id), False{}, no_lead) : {L.is_crystalliser(Bool.pick(R.Role, _, R.Crystalliser{}, Bool.pick(R.Role, R.has(shores, id), R.Bridge{}, Bool.pick(R.Role, R.has(alone, id), R.Keeper{}, R.Chorus{})))) == False{} : Bool}
  not_built(R.has(shores, id), R.has(alone, id))

def L.only_a_shore_bridges(id, leads, shores, alone, no_shore):
  %Equal.sym(Bool, R.has(shores, id), False{}, no_shore) : {L.is_bridge(Bool.pick(R.Role, R.has(leads, id), R.Crystalliser{}, Bool.pick(R.Role, _, R.Bridge{}, Bool.pick(R.Role, R.has(alone, id), R.Keeper{}, R.Chorus{})))) == False{} : Bool}
  not_bridging(R.has(leads, id), R.has(alone, id))

def L.nobody_alone_is_a_chorus(id, leads, shores, alone, is_alone):
  %Equal.sym(Bool, R.has(alone, id), True{}, is_alone) : {L.is_chorus(Bool.pick(R.Role, R.has(leads, id), R.Crystalliser{}, Bool.pick(R.Role, R.has(shores, id), R.Bridge{}, Bool.pick(R.Role, _, R.Keeper{}, R.Chorus{})))) == False{} : Bool}
  not_many(R.has(leads, id), R.has(shores, id))

def L.only_the_alone_keep(id, leads, shores, alone, in_company):
  %Equal.sym(Bool, R.has(alone, id), False{}, in_company) : {L.is_keeper(Bool.pick(R.Role, R.has(leads, id), R.Crystalliser{}, Bool.pick(R.Role, R.has(shores, id), R.Bridge{}, Bool.pick(R.Role, _, R.Keeper{}, R.Chorus{})))) == False{} : Bool}
  not_lone(R.has(leads, id), R.has(shores, id))

# ---------------------------------------------------------------------------
# When it is uncommon ground
# ---------------------------------------------------------------------------

# This sentence was put to people, and it has words.
def put_it(says: String, +put: String) -> Bool:
  Bool.and(String.eq(says, put), Bool.not(String.is_empty(put)))

def either(+one: R.Count, +other: R.Count) -> Bool:
  Bool.or(R.refuses(one), R.refuses(other))

def verdict(shores: Bool, this_one: Bool, agreed: Bool, no: Bool) -> R.Standing:
  Bool.pick(R.Standing, shores, Bool.pick(R.Standing, this_one, Bool.pick(R.Standing, agreed, R.Uncommon{}, Bool.pick(R.Standing, no, R.Fell{}, R.Offered{})), R.Offered{}), R.OneShore{})

# It is uncommon ground when all three hold, and never otherwise.
def all_three(shores: Bool, +this_one: Bool, +agreed: Bool, +no: Bool) -> {L.is_uncommon(verdict(shores, this_one, agreed, no)) == Bool.and(shores, Bool.and(this_one, agreed)) : Bool}:
  match shores:
    case False{}:
      {==}
    case True{}:
      match this_one:
        case False{}:
          {==}
        case True{}:
          match agreed:
            case True{}:
              {==}
            case False{}:
              match no:
                case True{}:
                  {==}
                case False{}:
                  {==}

def weighed(+here: List<&2, String>, +there: List<&2, String>, +says: String, +put: String, +one: R.Count, +other: R.Count, +v: Bool, e: {Bool.and(R.two_shores(here, there), Bool.and(put_it(says, put), Bool.and(R.agrees(one), R.agrees(other)))) == v : Bool}) -> {L.is_uncommon(R.standing(here, there, says, put, one, other)) == v : Bool}:
  %Equal.sym(Bool, L.is_uncommon(verdict(R.two_shores(here, there), put_it(says, put), Bool.and(R.agrees(one), R.agrees(other)), either(one, other))), Bool.and(R.two_shores(here, there), Bool.and(put_it(says, put), Bool.and(R.agrees(one), R.agrees(other)))),
    all_three(R.two_shores(here, there), put_it(says, put), Bool.and(R.agrees(one), R.agrees(other)), either(one, other))) : {_ == v : Bool}
  e

def L.a_bridge_needs_this_shore(there, says, put, one, other):
  {==}

def no_bridge(+shores: Bool, +this_one: Bool, +agreed: Bool, +no: Bool, e: {shores == False{} : Bool}) -> {verdict(shores, this_one, agreed, no) == R.OneShore{} : R.Standing}:
  %Equal.sym(Bool, shores, False{}, e) : {verdict(_, this_one, agreed, no) == R.OneShore{} : R.Standing}
  {==}

def L.a_bridge_needs_that_shore(here, says, put, one, other):
  no_bridge(R.two_shores(here, Nil{}), put_it(says, put), Bool.and(R.agrees(one), R.agrees(other)), either(one, other), and_no(Bool.not(R.none(here))))

def L.nobody_stands_on_both_shores(before, id, after, there, says, put, one, other, on_both):
  no_bridge(R.two_shores(L.with(String, before, id, after), there), put_it(says, put), Bool.and(R.agrees(one), R.agrees(other)), either(one, other),
    later(Bool.not(R.none(L.with(String, before, id, after))), Bool.and(Bool.not(R.none(there)), R.none(R.shared(L.with(String, before, id, after), there))),
      later(Bool.not(R.none(there)), R.none(R.shared(L.with(String, before, id, after), there)), shared_some(before, id, after, there, on_both))))

def L.no_crowd_carries_the_other_shore(here, there, says, put, crowd, other, not_agreed):
  weighed(here, there, says, put, crowd, other, False{},
    later(R.two_shores(here, there), Bool.and(put_it(says, put), Bool.and(R.agrees(crowd), R.agrees(other))),
      later(put_it(says, put), Bool.and(R.agrees(crowd), R.agrees(other)), later(R.agrees(crowd), R.agrees(other), not_agreed))))

def turned(+shores: Bool, +this_one: Bool, +a: Bool, +b: Bool) -> {Bool.and(shores, Bool.and(this_one, Bool.and(b, a))) == Bool.and(shores, Bool.and(this_one, Bool.and(a, b))) : Bool}:
  %and_turns(a, b) : {Bool.and(shores, Bool.and(this_one, _)) == Bool.and(shores, Bool.and(this_one, Bool.and(a, b))) : Bool}
  {==}

def L.both_shores_weigh_the_same(here, there, says, put, one, other):
  Equal.sym(Bool, L.is_uncommon(R.standing(here, there, says, put, other, one)), L.is_uncommon(R.standing(here, there, says, put, one, other)),
    weighed(here, there, says, put, other, one, L.is_uncommon(R.standing(here, there, says, put, one, other)),
      Equal.sym(Bool, L.is_uncommon(R.standing(here, there, says, put, one, other)), Bool.and(R.two_shores(here, there), Bool.and(put_it(says, put), Bool.and(R.agrees(other), R.agrees(one)))),
        weighed(here, there, says, put, one, other, Bool.and(R.two_shores(here, there), Bool.and(put_it(says, put), Bool.and(R.agrees(other), R.agrees(one)))),
          turned(R.two_shores(here, there), put_it(says, put), R.agrees(other), R.agrees(one))))))

def L.a_vote_is_for_one_sentence(here, there, says, put, one, other, another):
  weighed(here, there, says, put, one, other, False{},
    later(R.two_shores(here, there), Bool.and(put_it(says, put), Bool.and(R.agrees(one), R.agrees(other))),
      first(put_it(says, put), Bool.and(R.agrees(one), R.agrees(other)), first(String.eq(says, put), Bool.not(String.is_empty(put)), another))))

def L.both_shores_make_it(here, there, says, put, one, other, shores, this_one, some_words, one_agrees, other_agrees):
  %Equal.sym(Bool, R.two_shores(here, there), True{}, shores) : {verdict(_, put_it(says, put), Bool.and(R.agrees(one), R.agrees(other)), either(one, other)) == R.Uncommon{} : R.Standing}
  %Equal.sym(Bool, String.eq(says, put), True{}, this_one) : {verdict(True{}, Bool.and(_, Bool.not(String.is_empty(put))), Bool.and(R.agrees(one), R.agrees(other)), either(one, other)) == R.Uncommon{} : R.Standing}
  %Equal.sym(Bool, String.is_empty(put), False{}, some_words) : {verdict(True{}, Bool.not(_), Bool.and(R.agrees(one), R.agrees(other)), either(one, other)) == R.Uncommon{} : R.Standing}
  %Equal.sym(Bool, R.agrees(one), True{}, one_agrees) : {verdict(True{}, True{}, Bool.and(_, R.agrees(other)), either(one, other)) == R.Uncommon{} : R.Standing}
  %Equal.sym(Bool, R.agrees(other), True{}, other_agrees) : {verdict(True{}, True{}, _, either(one, other)) == R.Uncommon{} : R.Standing}
  {==}

def L.four_answers_are_too_few(yes):
  {==}

def L.nobody_agrees_without_an_answer(yes, all, too_many):
  later(Nat.is_le(5n, all), Bool.and(Nat.is_le(yes, all), Nat.is_le(Nat.mul(all, 3n), Nat.mul(yes, 5n))),
    first(Nat.is_le(yes, all), Nat.is_le(Nat.mul(all, 3n), Nat.mul(yes, 5n)), too_many))

def L.three_in_five_agree():
  {==}

def L.two_in_five_do_not():
  {==}
