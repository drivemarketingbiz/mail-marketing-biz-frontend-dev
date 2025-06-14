import React from 'react';
import { LeadsPageElement, LeadsPageElementTypeEnum } from '@/interfaces/leads-page';
import {
  HeaderElement,
  FormElement,
  ImageElement,
  ReviewsElement,
  FAQElement,
  VideoElement,
  FooterElement,
} from './elements';

interface Props {
  element: LeadsPageElement;
  isPreview?: boolean;
  selectedDevice?: 'desktop' | 'tablet' | 'mobile';
}

const LeadPageBuilderElementPreview: React.FC<Props> = ({
  element,
  isPreview = true,
  selectedDevice = 'desktop',
}) => {
  const renderElement = () => {
    switch (element.type) {
      case LeadsPageElementTypeEnum.Header:
        return (
          <HeaderElement
            config={element.config as any}
            isPreview={isPreview}
            selectedDevice={selectedDevice}
          />
        );
      case LeadsPageElementTypeEnum.Form:
        return (
          <FormElement config={element.config as any} isPreview={isPreview} selectedDevice={selectedDevice} />
        );
      case LeadsPageElementTypeEnum.Image:
        return (
          <ImageElement
            config={element.config as any}
            isPreview={isPreview}
            selectedDevice={selectedDevice}
          />
        );
      case LeadsPageElementTypeEnum.Reviews:
        return (
          <ReviewsElement
            config={element.config as any}
            isPreview={isPreview}
            selectedDevice={selectedDevice}
          />
        );
      case LeadsPageElementTypeEnum.FAQ:
        return (
          <FAQElement config={element.config as any} isPreview={isPreview} selectedDevice={selectedDevice} />
        );
      case LeadsPageElementTypeEnum.Video:
        return (
          <VideoElement
            config={element.config as any}
            isPreview={isPreview}
            selectedDevice={selectedDevice}
          />
        );
      case LeadsPageElementTypeEnum.Footer:
        return (
          <FooterElement
            config={element.config as any}
            isPreview={isPreview}
            selectedDevice={selectedDevice}
          />
        );
      default:
        return (
          <div className="h-40 bg-gray-100 rounded-lg flex items-center justify-center">
            <span className="text-gray-500">Unknown element type: {element.type}</span>
          </div>
        );
    }
  };

  return <div className="w-full">{renderElement()}</div>;
};

export default LeadPageBuilderElementPreview;
