import { Language } from './languages.entity';
import CONSTANTS from 'src/Constants';


export const languagesProviders = [
    {
        provide: CONSTANTS.REPOSITORIES.LANGUAGES,
        useValue: Language
    },
]
