import React from 'react';
import ReactDOM from 'react-dom';
import App from './App';

// The AWS SDK needs browser APIs that the test environment does not provide
jest.mock('./lib/upload', () => ({ __esModule: true, default: jest.fn() }));

it('renders without crashing', () => {
  const div = document.createElement('div');
  ReactDOM.render(<App />, div);
  ReactDOM.unmountComponentAtNode(div);
});
