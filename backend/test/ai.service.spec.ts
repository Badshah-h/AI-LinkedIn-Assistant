import { Test, TestingModule } from '@nestjs/testing';
import { AiService } from '../src/modules/ai/ai.service';
import { AiProvidersService } from '../src/modules/settings/ai-providers.service';
import { SettingsService } from '../src/modules/settings/settings.service';

describe('AiService', () => {
    let service: AiService;

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                AiService,
                {
                    provide: AiProvidersService,
                    useValue: {
                        getActive: jest.fn(),
                    },
                },
                {
                    provide: SettingsService,
                    useValue: {
                        getSettings: jest.fn(),
                    },
                },
            ],
        }).compile();

        service = module.get<AiService>(AiService);
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });
});