import { SttBaseProvider } from './stt-base.js';
import { escapeHtml } from '../../../utils.js';

export class OpenAICompatibleSttProvider extends SttBaseProvider {
    constructor() {
        super();

        this.providerName = 'OpenAI Compatible';
        this.idPrefix = 'openai_compatible_stt';

        this.defaultSettings = {
            language: 'en',
            model: '',
            endpoint: 'http://127.0.0.1:8000/v1/audio/transcriptions',
            apiKey: '',
        };

        this.providerNote =
            'Custom OpenAI-compatible speech recognition endpoint.';

        this.modelOptions = [];
    }

    get settingsHtml() {
        return `
            <div class="flex-container flexFlowColumn">
                <b>${escapeHtml(this.providerNote)}</b>

                <label for="${this.idPrefix}_endpoint">
                    Transcription URL
                </label>
                <input
                    id="${this.idPrefix}_endpoint"
                    type="text"
                    class="text_pole"
                    placeholder="http://localhost:8000/v1/audio/transcriptions"
                />

                <label for="${this.idPrefix}_model">
                    Model
                </label>
                <input
                    id="${this.idPrefix}_model"
                    type="text"
                    class="text_pole"
                    placeholder="Model identifier"
                />

                <label for="${this.idPrefix}_api_key">
                    API Key (optional)
                </label>
                <input
                    id="${this.idPrefix}_api_key"
                    type="password"
                    class="text_pole"
                    placeholder="API key"
                />
            </div>
        `;
    }

    onSettingsChange() {
        this.settings.endpoint =
            String($(`#${this.idPrefix}_endpoint`).val()).trim();

        this.settings.model =
            String($(`#${this.idPrefix}_model`).val()).trim();

        this.settings.apiKey =
            String($(`#${this.idPrefix}_api_key`).val());
    }

    loadSettings(settings) {
        super.loadSettings(settings);

        $(`#${this.idPrefix}_endpoint`).val(this.settings.endpoint);
        $(`#${this.idPrefix}_model`).val(this.settings.model);
        $(`#${this.idPrefix}_api_key`).val(this.settings.apiKey);
    }

    async processAudio(audioBlob) {
        const endpoint = this.settings.endpoint.trim();

        if (!endpoint) {
            throw new Error('Transcription URL is empty');
        }

        const formData = new FormData();

        formData.append('file', audioBlob, 'record.wav');
        formData.append('model', this.settings.model);

        if (this.settings.language) {
            formData.append('language', this.settings.language);
        }

        formData.append('response_format', 'json');

        const headers = {};

        if (this.settings.apiKey) {
            headers.Authorization = `Bearer ${this.settings.apiKey}`;
        }

        const response = await fetch(endpoint, {
            method: 'POST',
            headers,
            body: formData,
        });

        if (!response.ok) {
            const error = await response.text();
            throw new Error(
                `HTTP ${response.status}: ${error}`
            );
        }

        const result = await response.json();

        if (typeof result.text !== 'string') {
            throw new Error(
                'Invalid response: expected JSON containing a text field'
            );
        }

        return result.text;
    }
}
