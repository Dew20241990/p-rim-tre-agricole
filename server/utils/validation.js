import Joi from 'joi';

export const loginSchema = Joi.object({
  username: Joi.string().required(),
  password: Joi.string().required()
});

export const beneficiarySchema = Joi.object({
  nationalId: Joi.string().required(),
  firstName: Joi.string().required(),
  lastName: Joi.string().required(),
  birthDate: Joi.date().required(),
  birthPlace: Joi.string().required(),
  residencePlace: Joi.string().required(),
  fatherName: Joi.string().required(),
  motherName: Joi.string().required(),
  motherLastName: Joi.string().required(),
  maritalStatus: Joi.string().valid('متزوج', 'عازب').required(),
  decisionNumber: Joi.string().required(),
  decisionDate: Joi.date().required(),
  decisionType: Joi.string().valid('امتياز فلاحي', 'حيازة على الملكية العقارية').required(),
  areaName: Joi.string().required(),
  areaSize: Joi.number().positive().required(),
  plotNumber: Joi.string().required()
});

export const areaSchema = Joi.object({
  name: Joi.string().required(),
  size: Joi.number().positive().required(),
  date: Joi.date().required(),
  googleMapsUrl: Joi.string().uri(),
  type: Joi.string().valid('امتياز', 'حيازة').required()
});

export const decisionSchema = Joi.object({
  number: Joi.string().required(),
  date: Joi.date().required(),
  type: Joi.string().valid('امتياز فلاحي', 'حيازة على الملكية العقارية').required(),
  subject: Joi.string().required(),
  areaId: Joi.string().required()
});

export const districtRecordSchema = Joi.object({
  number: Joi.string().required(),
  date: Joi.date().required()
});

export const cc4Schema = Joi.object({
  beneficiaryId: Joi.string().required(),
  status: Joi.string().valid('موجب', 'سالب').required(),
  number: Joi.string().when('status', {
    is: 'موجب',
    then: Joi.required(),
    otherwise: Joi.optional()
  }),
  date: Joi.date().when('status', {
    is: 'موجب',
    then: Joi.required(),
    otherwise: Joi.optional()
  })
});

export const landRegistrySchema = Joi.object({
  beneficiaryId: Joi.string().required(),
  contractNumber: Joi.string().required(),
  contractDate: Joi.date().required(),
  registrationDate: Joi.date().required(),
  volumeNumber: Joi.string().required()
});

export const resolutiveContractSchema = Joi.object({
  beneficiaryId: Joi.string().required(),
  contractNumber: Joi.string().required(),
  contractDate: Joi.date().required(),
  status: Joi.string().valid('مشهر', 'غير مشهر', 'قيد الاشهار').required(),
  registrationDate: Joi.date().when('status', {
    is: 'مشهر',
    then: Joi.required(),
    otherwise: Joi.optional()
  }),
  volume: Joi.string().when('status', {
    is: 'مشهر',
    then: Joi.required(),
    otherwise: Joi.optional()
  }),
  notes: Joi.string()
});

export const documentVerificationSchema = Joi.object({
  beneficiaryId: Joi.string().required(),
  decisionSubject: Joi.string().required(),
  hasDecision: Joi.boolean().required(),
  hasResolutiveDecision: Joi.boolean().required(),
  hasAdministrativeContract: Joi.boolean().required(),
  hasLandRegistry: Joi.boolean().required(),
  hasResolutiveContract: Joi.boolean().required()
});