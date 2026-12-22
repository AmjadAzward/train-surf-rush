import { boardUnlocked, profile, riders, gear } from "../game/progress";
import { portrait } from "./arcade";
import { t } from "./menu";

export function garage() {
  const options = (names: string[], id: string, value: number) =>
    `<label>${t(id)}<select id="${id}">${names.map((name, i) => `<option value="${i}" ${i === value ? "selected" : ""} ${id === "boardChoice" && !boardUnlocked(i) ? "disabled" : ""}>${t(name)}</option>`).join("")}</select></label>`;
  return `<div class="garage">
 ${options(["None", "Coast board", "Stunt board"], "boardChoice", profile.board)}
 ${options(["None", "Parrot", "Puppy"], "petChoice", profile.pet)}
 <small>${t("boardHelp")}</small>
 <div class="mastery">${riders.map((r, i) => `<div>${portrait(r)}<b>${gear[r].split(" ")[0]}</b><span>${profile.mastery[i]} m</span><progress max="1500" value="${profile.mastery[i]}"></progress></div>`).join("")}</div>
 <label>${t("Master kit")}<input type="checkbox" id="masterKit" ${profile.masterKit ? "checked" : ""}></label><small>${t("kitHelp")}</small>
 </div>`;
}
