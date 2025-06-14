import { LeadsPageElementTypeEnum } from '@/interfaces/leads-page';
import {
  faqElementDefaultConfig,
  footerElementDefaultConfig,
  formElementDefaultConfig,
  headerElementDefaultConfig,
  imageElementDefaultConfig,
  reviewsElementDefaultConfig,
  videoElementDefaultConfig,
} from './default-config-data';

const defaultConfigMap = {
  [LeadsPageElementTypeEnum.FAQ]: faqElementDefaultConfig,
  [LeadsPageElementTypeEnum.Footer]: footerElementDefaultConfig,
  [LeadsPageElementTypeEnum.Form]: formElementDefaultConfig,
  [LeadsPageElementTypeEnum.Header]: headerElementDefaultConfig,
  [LeadsPageElementTypeEnum.Image]: imageElementDefaultConfig,
  [LeadsPageElementTypeEnum.Reviews]: reviewsElementDefaultConfig,
  [LeadsPageElementTypeEnum.Video]: videoElementDefaultConfig,
} as const;

export default defaultConfigMap;
