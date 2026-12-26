import * as React from 'react';
import { fireEvent, render } from '@testing-library/react';

import UploadPage from '../UploadPage';
import upload from '../../lib/upload';

jest.mock('../../lib/upload', () => ({ __esModule: true, default: jest.fn() }));

const uploadMock = upload as jest.Mock;
const FILE_A = new File(['a'], 'a.txt');
const FILE_B = new File(['b'], 'b.txt');

describe('UploadPage', (): void => {
    beforeEach((): void => {
        uploadMock.mockReset();
        jest.spyOn(console, 'error').mockImplementation(() => undefined);
    });

    afterEach((): void => {
        jest.restoreAllMocks();
    });

    it('should disable the button until a file is selected', (): void => {
        const { getByText, getByTestId } = render(<UploadPage />);
        expect(getByText('Queue Files')).toBeDisabled();

        fireEvent.change(getByTestId('fileInput'), { target: { files: [FILE_A] } });
        expect(getByText('Queue Files')).toBeEnabled();
    });

    it('should upload every selected file', async (): Promise<void> => {
        uploadMock.mockResolvedValue(undefined);
        const { getByText, getByTestId, findByText } = render(<UploadPage />);

        fireEvent.change(getByTestId('fileInput'), { target: { files: [FILE_A, FILE_B] } });
        fireEvent.click(getByText('Queue Files'));

        expect(await findByText('Uploaded')).toBeInTheDocument();
        expect(uploadMock.mock.calls).toEqual([[{ content: FILE_A }], [{ content: FILE_B }]]);
        expect(getByText('Queue Files')).toBeDisabled();
    });

    it('should report failed files and retry only those', async (): Promise<void> => {
        uploadMock.mockResolvedValueOnce(undefined).mockRejectedValueOnce(new Error('denied'));
        const { getByText, getByTestId, findByText, queryByText } = render(<UploadPage />);

        fireEvent.change(getByTestId('fileInput'), { target: { files: [FILE_A, FILE_B] } });
        fireEvent.click(getByText('Queue Files'));

        expect(await findByText(/Could not upload/)).toBeInTheDocument();
        expect(getByText('a.txt')).toBeInTheDocument();
        expect(getByText('b.txt')).toBeInTheDocument();

        uploadMock.mockReset();
        uploadMock.mockResolvedValue(undefined);
        fireEvent.click(getByText('Queue Files'));

        expect(await findByText('Uploaded')).toBeInTheDocument();
        expect(uploadMock.mock.calls).toEqual([[{ content: FILE_B }]]);
        expect(queryByText(/Could not upload/)).not.toBeInTheDocument();
    });
});
