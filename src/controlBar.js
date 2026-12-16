import {sjdon} from "./sjdon";

export const ControlBar = sjdon(({model}) => {
    return ["div", {className: "controlBar"},
        ["button", {onClick: model.clear, disabled: model.isEmpty()}, "Restart"],
    ]
})
