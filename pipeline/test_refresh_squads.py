"""python3 -m unittest discover pipeline"""
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from refresh_squads import CLUBS, born, merge, squad_of, suggestions  # noqa: E402

PAGE = """
==Players==
===First-team squad===
{{Fs start}}
{{Fs player|no=2|nat=SCO|name=[[Nicky Devlin]]|pos=DF|other=[[Captain (association football)|captain]]}}
{{fs player | no=11 | nat=sco | name=[[Lewis Smith (footballer)|Lewis Smith]] | pos=MF}}
<!-- {{Fs player|no=99|nat=SCO|name=[[Hidden Man]]|pos=FW}} -->
{{Fs player|no=45|nat=SCO|name=No O'Page<ref>A paper</ref>|pos=FW}}
{{Fs player|no=46|nat=SCO|name=TBC|pos=FW}}
{{Fs player|no=47|nat=SCO|name=lol 123|pos=FW}}
{{Fs player|no=|nat=SCO|name=[[No Number]]|pos=FW}}
===Out on loan===
{{Fs player|no=20|nat=SCO|name=[[Away Lad]]|pos=FW}}
===Retired numbers===
{{Fs player|no=10|nat=SCO|name=[[Old Hero]]|pos=FW}}
"""


def squads():
    """Twenty made-up players at every club."""
    return {c: [[f"{c} Player {n}", c, "MF", "Scotland", "2000-01-01", n] for n in range(1, 21)] for c in CLUBS}


def rows():
    return [r for squad in squads().values() for r in squad]


class Reading(unittest.TestCase):
    def test_takes_the_first_team_and_nobody_else(self):
        got = list(squad_of(PAGE))
        self.assertEqual([p["name"] for p in got], ["Nicky Devlin", "Lewis Smith", "No O'Page"])
        self.assertIsNone(got[2]["link"])
        self.assertEqual(got[1], {"name": "Lewis Smith", "link": "Lewis Smith (footballer)", "role": "MF", "nation": "SCO", "shirt": 11})

    def test_reads_a_birthday_however_it_is_written(self):
        for text in (
            "{{birth date and age|1993|10|17|df=y}}",
            "{{Birth date and age|df=yes|1993|10|17}}",
            "{{birth date|1993|10|17}}",
            "{{birth date and age2|2026|12|22|1993|10|17}}",
        ):
            self.assertEqual(born(f"{{{{Infobox football biography\n| birth_date = {text}\n}}}}"), "1993-10-17", text)
        self.assertIsNone(born("{{Infobox football biography| birth_date = 1993}}"))
        self.assertIsNone(born("{{birth date and age|1993|13|45}}"))


class Merging(unittest.TestCase):
    def test_changes_nothing_when_nothing_has(self):
        after, said = merge(rows(), squads(), 5)
        self.assertEqual((sorted(after), said), (sorted(rows()), []))

    def test_a_move_ends_one_spell_and_starts_another(self):
        new = squads()
        mover = new["Dundee"].pop(0)
        new["Hibs"].append([mover[0], "Hibs", "MF", "Scotland", "2000-01-01", 33])
        after, _ = merge(rows(), new, 5)
        self.assertEqual([r[1:2] + r[5:] for r in after if r[0] == mover[0]], [["Dundee", 1, 1, 5], ["Hibs", 33, 5]])

    def test_a_move_counts_while_the_old_club_still_lists_him(self):
        for old, club in (("Dundee", "Hibs"), ("Hibs", "Dundee")):
            new = squads()
            name = new[old][0][0]
            new[club].append([name, club, "MF", "Scotland", "2000-01-01", 33])
            after, _ = merge(rows(), new, 5)
            self.assertEqual([r[1] for r in after if r[0] == name and len(r) < 8], [club])

    def test_leaving_signing_and_coming_back(self):
        new = squads()
        gone = new["Celtic"].pop(0)
        new["Celtic"].append(["New Man", "Celtic", "FW", "Wales", "2001-01-01", 40])
        after, said = merge(rows(), new, 5)
        self.assertIn([*gone, 1, 5], after)
        self.assertIn(["New Man", "Celtic", "FW", "Wales", "2001-01-01", 40, 5], after)
        self.assertEqual(sorted(line[:3] for line in said), ["IN ", "OUT"])
        again, _ = merge(after, squads(), 9)
        self.assertEqual([r[6:] for r in again if r[0] == gone[0]], [[1, 5], [9]])
        names = {n["n"]: n for n in suggestions(again)}
        self.assertEqual(names["New Man"], {"n": "New Man", "f": 5, "u": 9})
        self.assertEqual(names[gone[0]], {"n": gone[0]})

    def test_running_twice_in_a_day_is_the_same_as_once(self):
        new = squads()
        new["Celtic"].pop(0)
        new["Rangers"][0][5] = 50
        once, _ = merge(rows(), new, 5)
        self.assertEqual(merge(once, new, 5), (once, []))
        undone, _ = merge(once, squads(), 5)
        self.assertEqual({(r[0], r[1], r[5]) for r in undone if len(r) < 8}, {(r[0], r[1], r[5]) for r in rows()})
        self.assertFalse([r for r in undone if len(r) == 8 and r[6] >= r[7]])

    def test_keeps_a_club_whose_list_cannot_be_right(self):
        for bad in ([], squads()["Celtic"][:9], [[f"Prank {n}", "Celtic", "GK", "Wales", "2000-01-01", n] for n in range(20)]):
            after, said = merge(rows(), {**squads(), "Celtic": bad}, 5)
            self.assertEqual(sorted(after), sorted(rows()))
            self.assertTrue(said[0].startswith("KEPT Celtic"))

    def test_only_reports_a_changed_birthday_or_nation(self):
        new = squads()
        new["Falkirk"][0][3:5] = ["Brazil", "1901-01-01"]
        after, said = merge(rows(), new, 5)
        self.assertEqual((sorted(after), len(said)), (sorted(rows()), 2))

    def test_a_birthday_can_turn_up_but_not_go_missing(self):
        without = squads()
        without["Falkirk"][0][4] = ""
        self.assertEqual(sorted(merge(rows(), without, 5)[0]), sorted(rows()))
        before = [r for squad in without.values() for r in squad]
        after, _ = merge(before, squads(), 5)
        self.assertEqual([r[4:] for r in after if r[0] == without["Falkirk"][0][0]], [["", 1, 1, 5], ["2000-01-01", 1, 5]])


if __name__ == "__main__":
    unittest.main()
