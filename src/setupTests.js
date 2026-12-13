import '@testing-library/jest-dom';
import { TextDecoder, TextEncoder } from 'util';

// jsdom doesn't ship these; the SHA-256 helper needs TextEncoder.
global.TextEncoder = global.TextEncoder || TextEncoder;
global.TextDecoder = global.TextDecoder || TextDecoder;

// jsdom doesn't implement scrolling.
window.scrollTo = jest.fn();
Element.prototype.scrollIntoView = jest.fn();

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
});

afterEach(() => {
  jest.clearAllMocks();
});

// React Router v6 prints v7 migration notices; they are noise in test output.
const realWarn = console.warn;
beforeAll(() => {
  jest.spyOn(console, 'warn').mockImplementation((...args) => {
    if (String(args[0]).includes('React Router Future Flag Warning')) return;
    realWarn(...args);
  });
});
