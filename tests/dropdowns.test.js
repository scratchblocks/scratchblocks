import { parse, loadLanguages, allLanguages } from "../syntax"
import { dropdownsFor } from "../locales-src/dropdowns.js"
import ar from "../locales/ar.json" with { type: "json" }
import de from "../locales/de.json" with { type: "json" }
import ja from "../locales/ja.json" with { type: "json" }
import zh from "../locales/zh-cn.json" with { type: "json" }

for (const [code, locale] of Object.entries({ ar, de, ja, "zh-cn": zh })) {
  loadLanguages({ [code]: { ...locale, dropdowns: dropdownsFor(code) } })
}

test.each([
  ["de", "go [backward v] (1) layers", "gehe (1) Ebenen [nach hinten v]"],
  ["de", "go to [nose v]", "gehe zu [Nase v]"],
  ["ja", "stop [all v]", "[すべてを止める v]"],
  ["zh-cn", "say ([size v] of [size v])", "说 ([size v] 的 [大小 v])"],
  ["zh-cn", "([my var v] of [sin v])", "([sin v] 的 [my var v])"],
  ["zh-cn", "delete (last v) of [all v]", "删除 [all v] 的第 (末尾 v) 项"],
  [
    "zh-cn",
    "switch backdrop to [next backdrop v] and wait",
    "换成 [下一个背景 v] 背景并等待",
  ],
  ["zh-cn", "set language to [English v]", "将朗读语言设置为 [英语 v]"],
  ["zh-cn", "(translate [Hello] to [English v])", "(将 [Hello] 译为 [英语 v])"],
  [
    "zh-cn",
    "when [left up right v] pressed in order",
    "当依次按下 [左 上 右 v] 键时",
  ],
  [
    "ar",
    "replace item (last v) of [all v] with [new]",
    "استبدل [new] بالعنصر (الأخير v) من [all v]",
  ],
])("round trip through %s: %s", (code, source, expected) => {
  const doc = parse(source)
  doc.translate(allLanguages[code])
  expect(doc.stringify()).toBe(expected)
  const translated = parse(expected, { languages: [code] })
  translated.translate(allLanguages.en)
  expect(translated.stringify()).toBe(source)
})

test("retains the menu key across missing translations", () => {
  const doc = parse("go [backward v] (1) layers")
  doc.translate({ ...allLanguages.de, dropdowns: {} })
  expect(doc.stringify()).toBe("gehe (1) Ebenen [backward v]")
  doc.translate(allLanguages.ja)
  expect(doc.stringify()).toBe("(1) 層 [奥に下げる v]")
  doc.translate(allLanguages.en)
  expect(doc.stringify()).toBe("go [backward v] (1) layers")
})

test("category overrides preserve stop block shape and script boundaries", () => {
  const doc = parse(
    "stop [other scripts in sprite v] :: control\nmove (10) steps",
  )
  expect(doc.scripts).toHaveLength(1)
  expect(doc.scripts[0].blocks[0].info.shape).toBe("stack")
  expect(
    parse("(move (10) steps :: motion)").scripts[0].blocks[0].info.id,
  ).toBeUndefined()
})
