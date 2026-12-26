import React, { useState } from 'react';
import { 
    Button,
    Form,
    Grid,
    Header,
    Image,
    Message,
    Segment
} from 'semantic-ui-react'
import FileInput from '../components/FileInput';
import upload from '../lib/upload';

function UploadPage(): JSX.Element {
    const [files, setFiles] = useState<File[]>([]);
    const [isUploading, setIsUploading] = useState(false);
    const [uploaded, setUploaded] = useState<string[]>([]);
    const [failed, setFailed] = useState<string[]>([]);
    // Changing the key remounts the file input, which clears its selection
    const [inputKey, setInputKey] = useState(0);

    const onFileChange = (selected: File[] | null) => {
        setFiles(selected || []);
        setUploaded([]);
        setFailed([]);
    };

    const onFormSubmit = async (evt: { preventDefault: () => void; }) => {
        evt.preventDefault(); // Stop form submit
        setIsUploading(true);
        setUploaded([]);
        setFailed([]);

        const succeededFiles: File[] = [];
        const failedFiles: File[] = [];

        for (const file of files) {
            try {
                await upload({ content: file });
                succeededFiles.push(file);
            } catch (error) {
                console.error(`Could not upload ${file.name}`, error);
                failedFiles.push(file);
            }
        }

        // Keep only the failed files, so submitting again retries just those
        setFiles(failedFiles);
        setUploaded(succeededFiles.map(({ name }) => name));
        setFailed(failedFiles.map(({ name }) => name));
        setIsUploading(false);

        if (failedFiles.length === 0) {
            setInputKey((key) => key + 1);
        }
    };

    return (
        <Grid textAlign='center' style={{ height: '50vh' }} verticalAlign='middle'>
            <Grid.Column style={{ maxWidth: 450 }}>
                <Header 
                    as='h2'
                    style={{ color: '#00338' }} 
                    textAlign='center'
                >
                    <Image style={{ paddingBottom: '10px' }} src='https://uploads-ssl.webflow.com/5d40663deee5235454fb5539/5ea0e0541bf6a5cb923b0149_logo-blue.svg' /> Upload your file(s)
                </Header>
                <Form size='large'>
                    <Segment stacked>
                        <FileInput key={inputKey} onFileChange={onFileChange} />
                        <Button
                            style={{ 
                                backgroundColor: '#317BE0',
                                marginTop: '20px',
                                color: 'white'
                            }} 
                            fluid 
                            size='large'
                            disabled={files.length === 0 || isUploading}
                            loading={isUploading}
                            onClick={onFormSubmit}
                        >
                            Queue Files
                        </Button>
                    </Segment>
                </Form>
                {uploaded.length > 0 && (
                    <Message positive header='Uploaded' list={uploaded} />
                )}
                {failed.length > 0 && (
                    <Message
                        negative
                        header='Could not upload. Click Queue Files to try again.'
                        list={failed}
                    />
                )}
                <Message>
                    Questions or comments? <a href='https://www.trustsitka.com/get-in-touch' target='new'>Contact Us!</a>
                </Message>
            </Grid.Column>
        </Grid>
    )
}

export default UploadPage;