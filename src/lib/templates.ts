import { UnitType } from '@/types/quotation';

export interface QuotationTemplate {
  id: string;
  nameKey: string; // key in i18n
  sections: Array<{
    nameKey: string;
    items: Array<{
      descKey: string;
      unit: UnitType;
      length?: string;
      height?: string;
      qty?: number;
      rateHint?: string; // Gray hint, e.g. "typical ₹1,200 - ₹1,500"
    }>;
  }>;
}

export const TEMPLATES_DATA: QuotationTemplate[] = [
  {
    id: 'blank',
    nameKey: 'builder.tpl_blank',
    sections: [
      {
        nameKey: 'builder.default_room_living',
        items: []
      }
    ]
  },
  {
    id: 'furniture',
    nameKey: 'builder.tpl_furniture',
    sections: [
      {
        nameKey: 'builder.room_living_room',
        items: [
          { descKey: 'builder.item_tv_unit', unit: 'sqft', length: '7\'0"', height: '6\'0"', rateHint: 'typical ₹1,200 - ₹1,500' },
          { descKey: 'builder.item_shoe_rack', unit: 'sqft', length: '4\'0"', height: '3\'0"', rateHint: 'typical ₹1,100 - ₹1,400' },
        ]
      },
      {
        nameKey: 'builder.room_master_bedroom',
        items: [
          { descKey: 'builder.item_wardrobe', unit: 'sqft', length: '8\'6"', height: '7\'3"', rateHint: 'typical ₹1,300 - ₹1,600' },
          { descKey: 'builder.item_bed_king', unit: 'nos', qty: 1, rateHint: 'typical ₹35,000 - ₹45,000' },
        ]
      },
      {
        nameKey: 'builder.room_kitchen',
        items: [
          { descKey: 'builder.item_modular_kitchen', unit: 'rft', length: '14\'0"', rateHint: 'typical ₹2,000 - ₹2,500' },
        ]
      }
    ]
  },
  {
    id: 'ceiling',
    nameKey: 'builder.tpl_ceiling',
    sections: [
      {
        nameKey: 'builder.room_living_room',
        items: [
          { descKey: 'builder.item_gypsum_ceiling', unit: 'sqft', length: '16\'0"', height: '12\'0"', rateHint: 'typical ₹100 - ₹130' },
          { descKey: 'builder.item_cove_light', unit: 'rft', length: '45\'0"', rateHint: 'typical ₹80 - ₹110' },
        ]
      },
      {
        nameKey: 'builder.room_master_bedroom',
        items: [
          { descKey: 'builder.item_pop_ceiling', unit: 'sqft', length: '12\'0"', height: '11\'0"', rateHint: 'typical ₹110 - ₹140' },
        ]
      }
    ]
  },
  {
    id: 'painting',
    nameKey: 'builder.tpl_painting',
    sections: [
      {
        nameKey: 'builder.room_entire_flat',
        items: [
          { descKey: 'builder.item_putty_primer', unit: 'sqft', length: '40\'0"', height: '10\'0"', rateHint: 'typical ₹15 - ₹25' },
          { descKey: 'builder.item_royal_emulsion', unit: 'sqft', length: '40\'0"', height: '10\'0"', rateHint: 'typical ₹35 - ₹50' },
          { descKey: 'builder.item_texture_wall', unit: 'lumpsum', rateHint: 'typical ₹12,000 - ₹18,000' },
        ]
      }
    ]
  },
  {
    id: 'flooring',
    nameKey: 'builder.tpl_flooring',
    sections: [
      {
        nameKey: 'builder.room_entire_flat',
        items: [
          { descKey: 'builder.item_vitrified_tiles', unit: 'sqft', length: '25\'0"', height: '18\'0"', rateHint: 'typical ₹70 - ₹95' },
          { descKey: 'builder.item_skirting', unit: 'rft', length: '80\'0"', rateHint: 'typical ₹40 - ₹60' },
        ]
      }
    ]
  },
  {
    id: 'electrical',
    nameKey: 'builder.tpl_electrical',
    sections: [
      {
        nameKey: 'builder.room_entire_flat',
        items: [
          { descKey: 'builder.item_light_point', unit: 'nos', qty: 24, rateHint: 'typical ₹600 - ₹800' },
          { descKey: 'builder.item_ac_point', unit: 'nos', qty: 3, rateHint: 'typical ₹1,200 - ₹1,600' },
          { descKey: 'builder.item_db_wiring', unit: 'lumpsum', rateHint: 'typical ₹10,000 - ₹15,000' },
        ]
      }
    ]
  }
];
