import React from 'react';
import {
  LeadsPageElement,
  LeadsPageElementTypeEnum,
  HeaderElementConfig,
  FormElementConfig,
  ImageElementConfig,
  ReviewsElementConfig,
  FAQElementConfig,
  VideoElementConfig,
  FooterElementConfig,
} from '@/interfaces/leads-page';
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
  theme?: {
    primaryColor?: string;
    secondaryColor?: string;
    backgroundColor?: string;
    textColor?: string;
    fontFamily?: string;
  };
}

const LeadPageBuilderElementPreview: React.FC<Props> = ({
  element,
  isPreview = true,
  selectedDevice = 'desktop',
  theme,
}) => {
  const renderElement = () => {
    const elementType = element.type;

    switch (elementType) {
      case LeadsPageElementTypeEnum.Header:
        return (
          <HeaderElement
            config={element.config as HeaderElementConfig}
            isPreview={isPreview}
            selectedDevice={selectedDevice}
          />
        );
      case LeadsPageElementTypeEnum.Form:
        return (
          <FormElement
            config={element.config as FormElementConfig}
            isPreview={isPreview}
            selectedDevice={selectedDevice}
          />
        );
      case LeadsPageElementTypeEnum.Image:
        return (
          <ImageElement
            config={element.config as ImageElementConfig}
            isPreview={isPreview}
            selectedDevice={selectedDevice}
          />
        );
      case LeadsPageElementTypeEnum.Reviews:
        return (
          <ReviewsElement
            config={element.config as ReviewsElementConfig}
            isPreview={isPreview}
            selectedDevice={selectedDevice}
          />
        );
      case LeadsPageElementTypeEnum.FAQ:
        return (
          <FAQElement
            config={element.config as FAQElementConfig}
            isPreview={isPreview}
            selectedDevice={selectedDevice}
          />
        );
      case LeadsPageElementTypeEnum.Video:
        return (
          <VideoElement
            config={element.config as VideoElementConfig}
            isPreview={isPreview}
            selectedDevice={selectedDevice}
          />
        );
      case LeadsPageElementTypeEnum.Footer:
        return (
          <FooterElement
            config={element.config as FooterElementConfig}
            isPreview={isPreview}
            selectedDevice={selectedDevice}
          />
        );
      default:
        return (
          <div className="h-40 bg-gray-100 rounded-lg flex items-center justify-center">
            <span className="text-gray-500">Unknown element type: {elementType}</span>
          </div>
        );
    }
  };

  return (
    <div
      className="w-full"
      style={
        {
          '--primary-color': theme?.primaryColor || '#3b82f6',
          '--secondary-color': theme?.secondaryColor || '#1e40af',
          '--background-color': theme?.backgroundColor || '#ffffff',
          '--text-color': theme?.textColor || '#1f2937',
          /* '--font-family': theme?.fontFamily || 'Inter, sans-serif', */
        } as React.CSSProperties
      }
    >
      {renderElement()}
    </div>
  );
};

export default LeadPageBuilderElementPreview;
