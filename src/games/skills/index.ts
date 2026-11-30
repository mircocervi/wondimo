import type { Skill } from "../types";
import { mathSkills } from "./math";
import { italianSkills } from "./italian";
import { englishSkills } from "./english";
import { scienceSkills } from "./science";
import { worldSkills } from "./world";
import { artSkills } from "./art";
import { logicSkills } from "./logic";

/** Tutti gli argomenti del programma, per materia. */
export const skills: Skill[] = [...mathSkills, ...italianSkills, ...englishSkills, ...scienceSkills, ...worldSkills, ...artSkills, ...logicSkills];
