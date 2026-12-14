"use strict";

import { formattingSettings } from "powerbi-visuals-utils-formattingmodel";

import FormattingSettingsCard = formattingSettings.SimpleCard;
import FormattingSettingsSlice = formattingSettings.Slice;
import FormattingSettingsModel = formattingSettings.Model;

class SceneCardSettings extends FormattingSettingsCard {
    autoRotate = new formattingSettings.ToggleSwitch({
        name: "autoRotate",
        displayName: "Auto rotate",
        value: true
    });

    rotateSpeed = new formattingSettings.NumUpDown({
        name: "rotateSpeed",
        displayName: "Rotate speed",
        value: 3
    });

    showLabels = new formattingSettings.ToggleSwitch({
        name: "showLabels",
        displayName: "Show value labels",
        value: true
    });

    threshold = new formattingSettings.NumUpDown({
        name: "threshold",
        displayName: "Margin threshold % (below = red)",
        value: 10
    });

    name: string = "scene";
    displayName: string = "3D scene";
    slices: Array<FormattingSettingsSlice> = [this.autoRotate, this.rotateSpeed, this.showLabels, this.threshold];
}

export class VisualFormattingSettingsModel extends FormattingSettingsModel {
    sceneCard = new SceneCardSettings();
    cards = [this.sceneCard];
}
