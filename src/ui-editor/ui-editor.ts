/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable no-use-before-define */

import { LitElement, css, html, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { fireEvent, HomeAssistant, LovelaceCardEditor } from 'custom-card-helpers';
import { assert } from 'superstruct';
import { EnergyFlowCardPlusConfig } from '../energy-flow-card-plus-config';
import { cardConfigStruct, generalConfigSchema, entitiesSchema, advancedOptionsSchema } from './schema/_schema-all';
import localize from '../localize/localize';

export const loadHaForm = async () => {
  if (customElements.get('ha-form')) return;

  const helpers = await (window as any).loadCardHelpers?.();
  if (!helpers) return;
  const card = await helpers.createCardElement({ type: 'entity' });
  if (!card) return;
  await card.getConfigElement();
};

@customElement('energy-flow-card-plus-editor')
export class EnergyFlowCardPlusEditor extends LitElement implements LovelaceCardEditor {
  @property({ attribute: false }) public hass!: HomeAssistant;
  @state() private _config?: EnergyFlowCardPlusConfig;

  public async setConfig(config: EnergyFlowCardPlusConfig): Promise<void> {
    // Migrate deprecated intermediates[] array to flat intermediate1/intermediate2 fields
    const intermediatesArr = config.entities?.intermediates;
    if (Array.isArray(intermediatesArr)) {
      if (!config.entities.intermediate1 && intermediatesArr[0]) {
        (config.entities as any).intermediate1 = intermediatesArr[0];
      }
      if (!config.entities.intermediate2 && intermediatesArr[1]) {
        (config.entities as any).intermediate2 = intermediatesArr[1];
      }
      delete (config.entities as any).intermediates;
    }

    assert(config, cardConfigStruct);
    this._config = config;
  }

  connectedCallback(): void {
    super.connectedCallback();
    loadHaForm();
  }

  protected render() {
    if (!this.hass || !this._config) {
      return nothing;
    }
    const hasMk8 = !!this._config?.entities?.grid_main;
    const data = {
      ...this._config,
      energy_date_selection: this._config.energy_date_selection ?? true,
    };

    return html`
      <div class="card-config">
        <ha-form
          .hass=${this.hass}
          .data=${data}
          .schema=${generalConfigSchema}
          .computeLabel=${this._computeLabelCallback}
          @value-changed=${this._valueChanged}
        ></ha-form>
        <div style="height: 24px"></div>
        <ha-form
          .hass=${this.hass}
          .data=${data}
          .schema=${entitiesSchema(localize, hasMk8)}
          .computeLabel=${this._computeLabelCallback}
          @value-changed=${this._valueChanged}
          class="entities-section"
        ></ha-form>
        <div style="height: 24px"></div>
        <ha-form
          .hass=${this.hass}
          .data=${data}
          .schema=${advancedOptionsSchema(localize)}
          .computeLabel=${this._computeLabelCallback}
          @value-changed=${this._valueChanged}
        ></ha-form>
      </div>
    `;
  }
  private _valueChanged(ev: any): void {
    const config = ev.detail.value || '';
    if (!this._config || !this.hass) {
      return;
    }

    // Handle "Enable Grid Main" toggle -- UI-only field, not persisted
    if (config?.entities?.grid?._enable_grid_main !== undefined) {
      const enabling = !!config.entities.grid._enable_grid_main;
      // Remove the UI-only field from config
      delete config.entities.grid._enable_grid_main;

      if (enabling) {
        // Activate MK8 mode: create empty grid_main entry
        config.entities = { ...config.entities, grid_main: {} };
      } else {
        // Deactivate MK8 mode: remove grid_main, intermediate1, intermediate2
        const { grid_main, intermediate1, intermediate2, ...restEntities } = config.entities;
        config.entities = restEntities;
      }
    }

    fireEvent(this, 'config-changed', { config });
  }

  private _computeLabelCallback = (schema: any) =>
    this.hass!.localize(`ui.panel.lovelace.editor.card.generic.${schema?.name}`) || localize(`editor.${schema?.name}`);

  static get styles() {
    return css`
      ha-form {
        width: 100%;
      }

      ha-icon-button {
        align-self: center;
      }

      .entities-section * {
        background-color: #f00;
      }

      .card-config {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 10px;
      }

      .config-header {
        display: flex;
        flex-direction: row;
        justify-content: space-between;
        align-items: center;
        width: 100%;
      }

      .config-header.sub-header {
        margin-top: 24px;
      }

      ha-icon {
        padding-bottom: 2px;
        position: relative;
        top: -4px;
        right: 1px;
      }
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'energy-flow-card-plus-editor': EnergyFlowCardPlusEditor;
  }
}
