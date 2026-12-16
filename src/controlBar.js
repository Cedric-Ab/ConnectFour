import {sjdon} from "./sjdon";

export const ControlBar = sjdon(({model}) => {
    return ["div", {className: "controlBar"},
        ["button", {onClick: model.undo, disabled: !model.canUndo()}, "Undo"],
        ["button", {onClick: model.redo, disabled: !model.canRedo()}, "Redo"],
        ["button", {onClick: model.clear, disabled: model.isEmpty()}, "Restart"],
    ]
})
