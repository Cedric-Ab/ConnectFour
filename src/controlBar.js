import {sjdon} from "./sjdon";

function createButton(label, action) {
    return ["button", {onClick: action.action, disabled: !action.isEnabled()}, label]
}

export const ControlBar = sjdon(({model}) => {
    return ["section", {className: "controlBar", "aria-label": "Game controls"},
        ["div", {className: "controlGroup controlGroup--history"},
            ["h2", {className: "controlGroupTitle"}, "Game"],
            createButton("Undo", model.undo),
            createButton("Redo", model.redo),
            createButton("Restart", model.restart),
        ],
        ["div", {className: "controlGroup controlGroup--storage"},
            ["h2", {className: "controlGroupTitle"}, "Save and load"],
            createButton("Save Local", model.saveLocal),
            createButton("Load Local", model.loadLocal),
            createButton("Save Server", model.saveServer),
            createButton("Load Server", model.loadServer),
        ]
    ]
})
