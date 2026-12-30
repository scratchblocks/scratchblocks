function assert(bool, message) {
  if (!bool) {
    throw new Error(`Assertion failed! ${message || ""}`)
  }
}

function indent(text) {
  return text
    .split("\n")
    .map(line => {
      return `  ${line}`
    })
    .join("\n")
}

// Approximate monospace columns for matrix continuations. Count a joined
// emoji as one glyph when the runtime supports grapheme segmentation.
let segmenter

function displayWidth(text) {
  if (/^[ -~]*$/.test(text)) {
    return text.length
  }
  if (!segmenter && typeof Intl !== "undefined" && Intl.Segmenter) {
    segmenter = new Intl.Segmenter(undefined, { granularity: "grapheme" })
  }
  const glyphs = segmenter ? segmenter.segment(text) : text
  let width = 0
  for (const glyph of glyphs) {
    const char = segmenter ? glyph.segment : glyph
    if (
      /^[\u0300-\u036f]/u.test(char) ||
      char === "\u200d" ||
      char === "\ufe0f"
    ) {
      continue
    }
    width +=
      /^[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\uff01-\uff60\uffe0-\uffe6\u{1f300}-\u{1faff}\u{20000}-\u{3fffd}]/u.test(
        char,
      )
        ? 2
        : 1
  }
  return width
}

const DIFF_MARK = "\uFFFCDIFF"

function prettyPrintDiff(text) {
  if (!text.includes(DIFF_MARK)) {
    return text
  }
  return text
    .split("\n")
    .map(line => {
      if (line.includes(DIFF_MARK)) {
        return line.replace(new RegExp(`( *)${DIFF_MARK}([-+])`, "g"), `$2$1`)
      }
      return `  ${line}`
    })
    .join("\n")
}

import {
  parseSpec,
  inputPat,
  parseInputNumber,
  iconPat,
  rtlLanguages,
  unicodeIcons,
  hexColorPat,
} from "./blocks.js"

export class Label {
  constructor(value, cls) {
    this.value = value
    this.cls = cls || ""
    this.el = null
    this.height = 12
    this.metrics = null
    this.x = 0
  }
  get isLabel() {
    return true
  }

  stringify() {
    return this._stringify()
  }

  _stringify() {
    if (this.value === "<" || this.value === ">") {
      return this.value
    }
    return this.value
      .replace(/([<>[\](){}\\])/g, "\\$1")
      .replace(/:{2,}/g, m => ":" + "\\:".repeat(m.length - 1))
  }
}

export class Icon {
  constructor(name) {
    this.name = name
    this.isArrow = name === "loopArrow"

    assert(Icon.icons[name], `no info for icon ${name}`)
  }
  get isIcon() {
    return true
  }

  static get icons() {
    return {
      greenFlag: true,
      stopSign: true,
      turnLeft: true,
      turnRight: true,
      loopArrow: true,
      addInput: true,
      delInput: true,
      list: true,
    }
  }

  stringify() {
    return this._stringify()
  }

  _stringify() {
    return unicodeIcons[`@${this.name}`] || ""
  }
}

export class Matrix {
  static get maxSize() {
    return 16
  }

  constructor(rows) {
    if (
      !rows.length ||
      rows.length > Matrix.maxSize ||
      rows.some(row => !row.length || row.length > Matrix.maxSize)
    ) {
      throw new RangeError("Invalid matrix dimensions")
    }
    const width = Math.max(...rows.map(row => row.length))
    this.rows = rows.map(row =>
      Array.from({ length: width }, (_, i) => !!row[i]),
    )
  }

  get isMatrix() {
    return true
  }

  stringify(separator = ",") {
    const rows = this.rows.map(row => row.map(Number).join(""))
    return `{${rows.join(separator)}}`
  }
}

export class Input {
  constructor(shape, value, menu) {
    this.shape = shape
    this.value = value
    this.menu = menu || null

    this.isRound = shape === "number" || shape === "number-dropdown"
    this.isBoolean = shape === "boolean"
    this.isStack = shape === "stack"
    this.isInset =
      shape === "boolean" || shape === "stack" || shape === "reporter"
    this.isColor = shape === "color"
    this.isMatrix = value instanceof Matrix
    this.hasArrow = shape === "dropdown" || shape === "number-dropdown"
    this.isDarker =
      shape === "boolean" || shape === "stack" || shape === "dropdown"
    this.isSquare =
      shape === "string" || shape === "color" || shape === "dropdown"

    this.hasLabel = !(this.isColor || this.isInset || this.isMatrix)
    this.label = this.hasLabel
      ? new Label(value, `literal-${this.shape}`)
      : null
    this.x = 0
  }
  get isInput() {
    return true
  }

  stringify(parentPrefix = "") {
    return this._stringify(undefined, parentPrefix)
  }

  _stringify(_extras, parentPrefix = "") {
    if (this.isColor) {
      assert(this.value[0] === "#")
      return `[${this.value}]`
    }

    if (this.isMatrix) {
      // Align continuation rows with the first digit after "({".
      const padding = " ".repeat(displayWidth(parentPrefix) + 2)
      return `(${this.value.stringify(`,\n${padding}`)} v)`
    }

    // Order sensitive; see #439
    let text = this.value ? String(this.value) : ""
    if (this.isSquare) {
      text = text.replace(/([\]\\])/g, "\\$1")
    }
    if (this.isRound) {
      text = text.replace(/([()[<])/g, "\\$1")
    }
    text = text.replace(/ v$/, " \\v")
    if (this.hasArrow) {
      text += " v"
    } else if (hexColorPat.test(text)) {
      text = "\\" + text // Escape hex colors
    }
    return this.isRound
      ? `(${text})`
      : this.isSquare
        ? `[${text}]`
        : this.isBoolean
          ? "<>"
          : this.isStack
            ? "{}"
            : text
  }

  translate(_lang) {
    if (this.hasArrow && !this.isMatrix) {
      this.value = this.menu || this.value // TODO translate dropdown value
      this.label = new Label(this.value, `literal-${this.shape}`)
    }
  }
}

export class Block {
  constructor(info, children, comment) {
    assert(info)
    this.info = { ...info }
    this.children = children
    this.comment = comment || null
    this.diff = null

    const shape = this.info.shape
    this.isHat =
      shape === "hat" ||
      shape === "cat" ||
      shape === "define-hat" ||
      shape === "define-cat"
    this.hasPuzzle =
      shape === "stack" ||
      shape === "hat" ||
      shape === "cat" ||
      shape === "c-block" ||
      shape === "define-hat" ||
      shape === "define-cat"
    this.isFinal = /cap/.test(shape)
    this.isCommand = shape === "stack" || shape === "cap" || /block/.test(shape)
    this.isOutline = shape === "outline"
    this.isReporter = shape === "reporter"
    this.isBoolean = shape === "boolean"

    this.isRing = shape === "ring"
    this.hasScript = /block/.test(shape)
    this.isElse = shape === "celse"
    this.isEnd = shape === "cend"
  }
  get isBlock() {
    return true
  }

  stringify(extras) {
    return prettyPrintDiff(this._stringify(extras))
  }

  _stringify(extras, prefix = "", headerComment = "") {
    let firstInput = null
    let checkAlias = false
    let currentLinePrefix =
      prefix + (this.isReporter || this.isBoolean ? "(" : "")
    let text = this.children
      .map((child, i, arr) => {
        if (child.isIcon) {
          checkAlias = true
        }
        if (!firstInput && !(child.isLabel || child.isIcon)) {
          firstInput = child
        }
        if (child.isScript) {
          currentLinePrefix = ""
          const header = headerComment
          headerComment = ""
          return (
            header +
            (child.isEmpty ? "\n" : `\n${indent(child._stringify())}\n`)
          )
        }
        let next = arr[i + 1]
        next = next && next.name === "loopArrow" ? arr[i + 2] : next
        const needsSpace = !(next && next.isScript)
        const value = child._stringify(undefined, currentLinePrefix)
        const part = value.trim() + (needsSpace ? " " : "")
        const newline = part.lastIndexOf("\n")
        currentLinePrefix =
          newline < 0 ? currentLinePrefix + part : part.slice(newline + 1)
        return part
      })
      .join("")
      .trim()

    if (this.info.shape === "reporter" && hexColorPat.test(text)) {
      return `(\\${text})`
    }

    const lang = this.info.language
    if (checkAlias && lang && this.info.selector) {
      const aliases = lang.nativeAliases[this.info.id]
      if (aliases && aliases.length) {
        let alias = aliases[0]
        // TODO make translate() not in-place, and use that
        if (inputPat.test(alias) && firstInput) {
          const before = prefix + alias.slice(0, alias.search(inputPat))
          alias = alias.replace(inputPat, () =>
            firstInput._stringify(undefined, before),
          )
        }
        return alias
      }
    }

    let overrides = extras || this.info.diff || ""
    if (
      this.info.categoryIsDefault === false ||
      (this.info.category === "custom-arg" &&
        (this.isReporter || this.isBoolean)) ||
      (this.info.category === "custom" && this.info.shape === "stack")
    ) {
      if (overrides) {
        overrides += " "
      }
      if (this.info.isReset && this.info.category === "obsolete") {
        overrides += "reset"
      } else {
        overrides += this.info.color || this.info.category
      }
    }
    if (this.info.shapeIsDefault === false) {
      if (overrides) {
        overrides += " "
      }
      overrides += this.info.shape === "define-cat" ? "cat" : this.info.shape
    }
    if (overrides) {
      text += ` :: ${overrides}`
    }
    if (
      (text.startsWith("+") || text.startsWith("-")) &&
      this.info.shape !== "reporter" &&
      this.info.shape !== "boolean"
    ) {
      text = `\\${text}`
    }
    const diff_text =
      this.diff && !this.info.diff ? `${DIFF_MARK}${this.diff} ` : ""
    return this.hasScript
      ? diff_text +
          text +
          "\n" +
          (Object.keys(lang.aliases).find(
            key => lang.aliases[key] === "scratchblocks:end",
          ) || "end")
      : this.info.shape === "reporter"
        ? `${diff_text}(${text})`
        : this.info.shape === "boolean"
          ? `${diff_text}<${text}>`
          : diff_text + text
  }

  translate(lang, isShallow) {
    if (!lang) {
      throw new Error("Missing language")
    }

    const id = this.info.id
    if (!id) {
      return
    }

    if (id === "PROCEDURES_DEFINITION") {
      // Find the first 'outline' child (there should be exactly one).
      const outline = this.children.find(child => child.isOutline)

      this.children = []
      for (const word of lang.definePrefix) {
        this.children.push(new Label(word))
      }
      this.children.push(outline)
      for (const word of lang.defineSuffix) {
        this.children.push(new Label(word))
      }
      return
    } else if (id === "PROCEDURES_CALL") {
      this.children.forEach(child => {
        if (!child.isLabel && !child.isIcon) {
          child.translate(lang)
        }
      })
      return
    }

    if (
      this.info.category === "custom-arg" ||
      this.info.category === "custom"
    ) {
      return
    }

    const oldSpec = this.info.language.commands[id]

    const nativeSpec = lang.commands[id]
    if (!nativeSpec) {
      return
    }
    const nativeInfo = parseSpec(nativeSpec)

    const rawArgs = this.children.filter(
      child => !child.isLabel && !child.isIcon,
    )

    if (!isShallow) {
      rawArgs.forEach(child => child.translate(lang))
    }

    // Work out indexes of existing children
    const oldParts = parseSpec(oldSpec).parts
    const oldInputOrder = oldParts
      .map(part => parseInputNumber(part))
      .filter(x => x)

    let highestNumber = 0
    const args = oldInputOrder.map(number => {
      highestNumber = Math.max(highestNumber, number)
      return rawArgs[number - 1]
    })
    const remainingArgs = rawArgs.slice(highestNumber)

    // Get new children by index
    this.children = nativeInfo.parts
      .map(part => {
        part = part.trim()
        if (!part) {
          return
        }
        const number = parseInputNumber(part)
        if (number) {
          return args[number - 1]
        }
        return iconPat.test(part) ? new Icon(part.slice(1)) : new Label(part)
      })
      .filter(x => x)

    // Push any remaining children, so we pick up C block bodies
    remainingArgs.forEach((arg, index) => {
      if (index === 1 && this.info.id === "CONTROL_IF") {
        this.children.push(new Label(lang.commands.CONTROL_ELSE))
      }
      this.children.push(arg)
    })

    this.info.language = lang
    this.info.isRTL = rtlLanguages.includes(lang.code)
    this.info.categoryIsDefault = true
  }
}

export class Comment {
  constructor(value, hasBlock) {
    this.label = new Label(value, "comment-label")
    this.width = null
    this.hasBlock = hasBlock
  }
  get isComment() {
    return true
  }

  stringify() {
    return this._stringify()
  }

  _stringify() {
    return `// ${this.label.value.trim()}`
  }
}

export class Glow {
  constructor(child) {
    assert(child)
    this.child = child
    if (child.isBlock) {
      this.shape = child.info.shape
      this.info = child.info
    } else {
      this.shape = "stack"
    }
  }
  get isGlow() {
    return true
  }

  stringify() {
    return prettyPrintDiff(this._stringify())
  }

  _stringify(_extras, prefix) {
    if (this.child.isBlock) {
      return this.child._stringify("+", prefix)
    }
    const lines = this.child._stringify().split("\n")
    return lines
      .map(line => {
        // Indented lines belong to nested scripts with their own diff markers.
        if (line.startsWith(" ") || line.includes(DIFF_MARK)) {
          return line
        }
        return `${DIFF_MARK}+ ${line}`
      })
      .join("\n")
  }

  translate(lang) {
    this.child.translate(lang)
  }
}

export class Script {
  constructor(blocks) {
    this.blocks = blocks
    this.isEmpty = !blocks.length
    this.isFinal = !this.isEmpty && blocks[blocks.length - 1].isFinal
  }
  get isScript() {
    return true
  }

  stringify() {
    return prettyPrintDiff(this._stringify())
  }

  _stringify() {
    return this.blocks
      .map(block => {
        const comment = block.comment ? ` ${block.comment._stringify()}` : ""
        // A matrix can span several lines before the first script begins.
        if (comment && block.isBlock && block.hasScript) {
          return block._stringify(undefined, "", comment)
        }
        return block._stringify() + comment
      })
      .join("\n")
  }

  translate(lang) {
    this.blocks.forEach(block => block.translate && block.translate(lang))
  }
}

export class Document {
  constructor(scripts) {
    this.scripts = scripts
  }

  stringify() {
    return this.scripts.map(script => script.stringify()).join("\n\n")
  }

  translate(lang) {
    this.scripts.forEach(script => script.translate(lang))
  }
}
