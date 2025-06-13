export enum LeadsPageElementTypeEnum {
  Image = 'Image',
  Header = 'Header',
  Form = 'Form',
  Reviews = 'Reviews',
  FAQ = 'FAQ',
  Video = 'Video',
  Footer = 'Footer',
}

export type LeadsPageElement = {
  id: string;
  type: string
};
