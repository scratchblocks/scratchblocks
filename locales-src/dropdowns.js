import { createRequire } from "node:module"

const require = createRequire(import.meta.url)
const localeNames = require("scratch-l10n").default
const {
  menuMap,
  spokenLanguages,
} = require("scratch-translate-extension-languages")

function messages(code) {
  return {
    ...require(`scratch-l10n/editor/blocks/${code}.json`),
    ...require(`scratch-l10n/editor/extensions/${code}.json`),
  }
}

const english = messages("en")
const spokenCodes =
  "ar zh-cn da nl en fr de hi is it ja ko nb pl pt-br pt ro ru es es-419 sv tr cy".split(
    " ",
  )

// Each key identifies a block and its numbered Scratch placeholder, independent
// of the order of the arguments in the translated block.
export function dropdownsFor(code) {
  const native = messages(code)
  const menus = {}
  function add(slots, prefix, names) {
    const menu = {}
    for (const name of names.split(" ")) {
      const key = prefix + name
      if (!english[key]) {
        throw new Error(`Unknown dropdown key: ${key}`)
      }
      if (native[key]) {
        menu[english[key]] = native[key].trim()
      }
    }
    for (const slot of slots.split(" ")) {
      menus[slot] = menu
    }
  }

  add("MOTION_GOTO:1", "MOTION_GOTO_", "POINTER RANDOM")
  add("MOTION_GLIDETO:2", "MOTION_GLIDETO_", "POINTER RANDOM")
  add("MOTION_POINTTOWARDS:1", "MOTION_POINTTOWARDS_", "POINTER RANDOM")
  add(
    "MOTION_SETROTATIONSTYLE:1",
    "MOTION_SETROTATIONSTYLE_",
    "LEFTRIGHT DONTROTATE ALLAROUND",
  )
  add(
    "LOOKS_SWITCHBACKDROPTO:1 LOOKS_SWITCHBACKDROPTOANDWAIT:1",
    "LOOKS_",
    "NEXTBACKDROP PREVIOUSBACKDROP RANDOMBACKDROP",
  )
  add(
    "LOOKS_SETEFFECTTO:1 LOOKS_CHANGEEFFECTBY:1",
    "LOOKS_EFFECT_",
    "COLOR FISHEYE WHIRL PIXELATE MOSAIC BRIGHTNESS GHOST",
  )
  add("LOOKS_GOTOFRONTBACK:1", "LOOKS_GOTOFRONTBACK_", "FRONT BACK")
  add(
    "LOOKS_GOFORWARDBACKWARDLAYERS:1",
    "LOOKS_GOFORWARDBACKWARDLAYERS_",
    "FORWARD BACKWARD",
  )
  add(
    "LOOKS_COSTUMENUMBERNAME:1 LOOKS_BACKDROPNUMBERNAME:1",
    "LOOKS_NUMBERNAME_",
    "NUMBER NAME",
  )
  add(
    "SOUND_CHANGEEFFECTBY:1 SOUND_SETEFFECTO:1",
    "SOUND_EFFECTS_",
    "PITCH PAN",
  )
  add(
    "EVENT_WHENKEYPRESSED:1 SENSING_KEYPRESSED:1",
    "EVENT_WHENKEYPRESSED_",
    "SPACE LEFT RIGHT DOWN UP ANY",
  )
  add("EVENT_WHENGREATERTHAN:1", "EVENT_WHENGREATERTHAN_", "TIMER LOUDNESS")
  add("CONTROL_STOP:1", "CONTROL_STOP_", "ALL THIS OTHER")
  add("CONTROL_CREATECLONEOF:1", "", "CONTROL_CREATECLONEOF_MYSELF")
  add("SENSING_TOUCHINGOBJECT:1", "SENSING_TOUCHINGOBJECT_", "POINTER EDGE")
  add("SENSING_DISTANCETO:1", "", "SENSING_DISTANCETO_POINTER")
  add("SENSING_SETDRAGMODE:1", "SENSING_SETDRAGMODE_", "DRAGGABLE NOTDRAGGABLE")
  add(
    "SENSING_OF:1",
    "SENSING_OF_",
    "XPOSITION YPOSITION DIRECTION COSTUMENUMBER COSTUMENAME SIZE VOLUME BACKDROPNUMBER BACKDROPNAME",
  )
  add("SENSING_OF:2", "", "SENSING_OF_STAGE")
  add(
    "SENSING_CURRENT:1",
    "SENSING_CURRENT_",
    "YEAR MONTH DATE DAYOFWEEK HOUR MINUTE SECOND",
  )
  add(
    "OPERATORS_MATHOP:1",
    "OPERATORS_MATHOP_",
    "ABS FLOOR CEILING SQRT SIN COS TAN ASIN ACOS ATAN LN LOG EEXP 10EXP",
  )
  add(
    "music.playDrumForBeats:1",
    "music.drum",
    "Snare Bass SideStick CrashCymbal OpenHiHat ClosedHiHat Tambourine HandClap Claves WoodBlock Cowbell Triangle Bongo Conga Cabasa Guiro Vibraslap Cuica",
  )
  add(
    "music.setInstrument:1",
    "music.instrument",
    "Piano ElectricPiano Organ Guitar ElectricGuitar Bass Pizzicato Cello Trombone Clarinet Saxophone Flute WoodenFlute Bassoon Choir Vibraphone MusicBox SteelDrum Marimba SynthLead SynthPad",
  )
  add(
    "pen.setColorParam:1 pen.changeColorParam:1",
    "pen.colorMenu.",
    "color saturation brightness transparency",
  )
  add("videoSensing.videoOn:1", "videoSensing.", "direction motion")
  add("videoSensing.videoOn:2", "videoSensing.", "sprite stage")
  add("videoSensing.videoToggle:1", "videoSensing.", "off on onFlipped")
  add(
    "text2speech.setVoiceBlock:1",
    "text2speech.",
    "alto tenor squeak giant kitten",
  )
  add(
    "microbit.whenButtonPressed:1 microbit.isButtonPressed:1",
    "",
    "microbit.buttonsMenu.any",
  )
  add("microbit.whenGesture:1", "microbit.gesturesMenu.", "jumped moved shaken")
  add(
    "microbit.whenTilted:1 microbit.isTilted:1",
    "microbit.tiltDirectionMenu.",
    "any back front left right",
  )
  add(
    "microbit.tiltAngle:1",
    "microbit.tiltDirectionMenu.",
    "back front left right",
  )
  add(
    "boost.setMotorDirection:2",
    "boost.motorDirection.",
    "backward forward reverse",
  )
  add(
    "boost.whenColor:1 boost.seeingColor:1",
    "boost.color.",
    "any black blue green red white yellow",
  )
  add("boost.whenTilted:1", "boost.tiltDirection.", "any up down left right")
  add("boost.getTiltAngle:1", "boost.tiltDirection.", "up down left right")
  add(
    "wedo2.motorOnFor:1 wedo2.motorOn:1 wedo2.motorOff:1 wedo2.startMotorPower:1 wedo2.setMotorDirection:1",
    "wedo2.motorId.",
    "a b all default",
  )
  add(
    "wedo2.setMotorDirection:2",
    "wedo2.motorDirection.",
    "forward backward reverse",
  )
  add(
    "wedo2.whenTilted:1 wedo2.isTilted:1",
    "wedo2.tiltDirection.",
    "any up down left right",
  )
  add("wedo2.getTiltAngle:1", "wedo2.tiltDirection.", "up down left right")
  add("gdxfor.whenForcePushedOrPulled:1", "gdxfor.", "pulled pushed")
  add(
    "gdxfor.whenGesture:1",
    "gdxfor.",
    "shaken startedFalling turnedFaceDown turnedFaceUp",
  )
  add(
    "gdxfor.whenTilted:1 gdxfor.isTilted:1",
    "gdxfor.tiltDirectionMenu.",
    "front back left right any",
  )
  add("gdxfor.getTilt:1", "gdxfor.tiltDirectionMenu.", "front back left right")
  add(
    "faceSensing.goToPart:1 faceSensing.whenSpriteTouchesPart:1",
    "faceSensing.",
    "nose mouth leftEye rightEye betweenEyes leftEar rightEar topOfHead",
  )
  add("faceSensing.whenTilted:1", "faceSensing.", "left right")
  add(
    "makeymakey.whenKeyPressed:1",
    "makeymakey.",
    "spaceKey leftArrow rightArrow upArrow downArrow",
  )
  add("DATA_DELETEOFLIST:1", "DATA_INDEX_", "LAST RANDOM ALL")
  add(
    "DATA_INSERTATLIST:2 DATA_REPLACEITEMOFLIST:1 DATA_ITEMOFLIST:1",
    "DATA_INDEX_",
    "LAST RANDOM",
  )

  const sequences = [
    "left up right",
    "right up left",
    "left right",
    "right left",
    "up down",
    "down up",
    "up right down left",
    "up left down right",
    "up up down down left right left right",
  ]
  const sequenceMenu = {}
  for (const sequence of sequences) {
    const words = sequence
      .split(" ")
      .map(word => native[`makeymakey.${word}ArrowShort`])
    if (words.every(Boolean)) {
      sequenceMenu[sequence] = words.join(" ")
    }
  }
  menus["makeymakey.whenKeysPressedInOrder:1"] = sequenceMenu

  const languageMenu = {}
  const names = lang =>
    new Map((menuMap[lang] || []).map(item => [item.code, item.name]))
  const en = names("en")
  const localized = names(code)
  for (const [key, name] of en) {
    if (localized.has(key)) {
      languageMenu[name] = localized.get(key)
    }
  }
  menus["translate.translateBlock:2"] = languageMenu

  // Speech supports some languages outside the Translate extension.
  en.set("hi", "Hindi")
  en.set("pt-br", "Portuguese (Brazilian)")
  en.set("es-419", "Spanish (Latin American)")
  for (const item of spokenLanguages.en) {
    en.set(item.code, item.name)
  }
  for (const item of spokenLanguages[code] || []) {
    localized.set(item.code, item.name)
  }
  const speechMenu = {}
  for (const key of spokenCodes) {
    const value = localized.get(key) || localeNames[key]?.name
    if (value && en.has(key)) {
      speechMenu[en.get(key)] = value.charAt(0).toUpperCase() + value.slice(1)
    }
  }
  menus["text2speech.setLanguageBlock:1"] = speechMenu
  return menus
}
