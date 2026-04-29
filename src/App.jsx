import React from 'react';
import { Card, Input, Button, Row, Col, Typography, message, Spin } from 'antd';
import axios from 'axios';
import './App.css';


const { Title, Paragraph } = Typography;

const App = () => {
  const [link, setLink] = React.useState('');
  const [images, setImages] = React.useState([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState(null);

  const handleSearch = async () => {
    if (!link) {
      message.warning('Please enter a valid URL.');
      return;
    }
    setLoading(true);
    setError(null);
    setImages([]);
    try {
      const response = await axios.post('http://localhost:8080/api/images', { url: link });
      if (Array.isArray(response.data) && response.data.length > 0) {
        setImages(response.data);
        message.success(`${response.data.length} images found!`);
      } else {
        setImages([]);
        message.info('No images found at the provided URL.');
      }
    } catch (err) {
      setError('Failed to fetch images. Please check the URL or try again later.');
      message.error('Failed to fetch images.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = (imgSrc) => {
    const link = document.createElement('a');
    link.href = imgSrc;
    link.download = imgSrc.split('/').pop() || 'image.jpg';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="container">
      <div className="header">
        <Title level={2} style={{ marginBottom: 0 }}>Image Downloader</Title>
        <Paragraph type="secondary" style={{ marginTop: 0 }}>
          Enter a website URL to extract and download all images present on that page.
        </Paragraph>
      </div>
      <div className="search-bar">
        <Input
          type="url"
          placeholder="Enter website URL (e.g. https://example.com)"
          value={link}
          onChange={e => setLink(e.target.value)}
          style={{ width: 400, marginRight: 16 }}
          onPressEnter={handleSearch}
          required
        />
        <Button type="primary" onClick={handleSearch} loading={loading}>
          Grab Images
        </Button>
      </div>
      {loading && (
        <div className="loading">
          <Spin size="large" />
        </div>
      )}
      {error && (
        <Paragraph type="danger" style={{ color: 'red', marginTop: 16 }}>{error}</Paragraph>
      )}
      <div className="image-grid">
        <Row gutter={[24, 24]}>
          {images && images.map((image, index) => (
            <Col xs={24} sm={12} md={8} lg={6} key={index}>
              <Card
                hoverable
                cover={<img alt={`Image ${index + 1}`} src={image} style={{ height: 200, objectFit: 'cover' }} />}
                actions={[
                  <Button type="link" onClick={() => handleDownload(image)} key="download">Download</Button>
                ]}
              >
                <Card.Meta title={`Image ${index + 1}`} description={image} />
              </Card>
            </Col>
          ))}
        </Row>
      </div>
    </div>
  );
}

export default App