import {sjdon} from "./sjdon";

function createButton(label, action) {
    return ["button", {onClick: action.action, disabled: !action.isEnabled()}, label]
}

export const ControlBar = sjdon(({model}) => {
    return ["div", {className: "controlBar"},
        ["div",
            createButton("Undo", model.undo),
            createButton("Redo", model.redo),
            createButton("Restart", model.restart),
        ],
        ["div",
            createButton("Save Local", model.saveLocal),
            createButton("Load Local", model.loadLocal),
            createButton("Save Server", model.saveServer),
            createButton("Load Server", model.loadServer),
        ]
    ]
})
