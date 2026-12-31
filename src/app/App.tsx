import type { ReactElement } from 'react';
import { BrowserRouter } from 'react-router';
import { CharacterApiProvider } from '../entities/character';
import type { CharacterApiPort } from '../entities/character';
import { AppRouter } from './router/AppRouter';

export interface AppProps {
  readonly apiAdapter?: CharacterApiPort;
}

export function App({ apiAdapter }: AppProps): ReactElement {
  return (
    <CharacterApiProvider adapter={apiAdapter}>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <AppRouter />
      </BrowserRouter>
    </CharacterApiProvider>
  );
}

export default App;
