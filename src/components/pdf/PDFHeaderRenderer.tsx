import React from 'react';
import { View, Text, Image, StyleSheet } from '@react-pdf/renderer';
import type { HeaderRenderData } from '@/lib/pdfHeaderConfig';

const styles = StyleSheet.create({
  logoSmall: {
    width: 44,
    height: 44,
    objectFit: 'contain',
  },
  metaText: {
    fontSize: 8,
    color: '#475569',
    fontFamily: 'Mukta',
  },
  metaTextRight: {
    fontSize: 8,
    color: '#475569',
    fontFamily: 'Mukta',
    textAlign: 'right',
  },
  metaTextCenter: {
    fontSize: 8,
    color: '#475569',
    fontFamily: 'Mukta',
    textAlign: 'center',
  },
  bold: {
    fontWeight: 'bold',
  },
  validTill: {
    color: '#b91c1c',
    fontWeight: 'bold',
  },
});

export interface PDFHeaderRendererProps {
  headerData: HeaderRenderData;
  quoteNumber: string;
  formattedDate: string;
  validUntilDate: string;
  labels: {
    quote_no: string;
    date: string;
    gst: string;
    valid_till: string;
    phone: string;
  };
}

export const PDFHeaderRenderer: React.FC<PDFHeaderRendererProps> = ({
  headerData,
  quoteNumber,
  formattedDate,
  validUntilDate,
  labels,
}) => {
  const {
    templateId,
    accentColor,
    tintColor,
    bandTextColor,
    businessName,
    tagline,
    logoBase64,
    address,
    gstNumber,
    contactLine,
  } = headerData;

  const quoteInfoItems = [
    React.createElement(
      Text,
      { key: 'qno', style: [styles.metaTextRight, styles.bold] },
      `${labels.quote_no}: ${quoteNumber}`
    ),
    React.createElement(
      Text,
      { key: 'date', style: styles.metaTextRight },
      `${labels.date}: ${formattedDate}`
    ),
    gstNumber
      ? React.createElement(
          Text,
          { key: 'gst', style: styles.metaTextRight },
          `${labels.gst}: ${gstNumber}`
        )
      : null,
    React.createElement(
      Text,
      { key: 'valid', style: [styles.metaTextRight, styles.validTill] },
      `${labels.valid_till}: ${validUntilDate}`
    ),
  ].filter(Boolean);

  // -------------------------------------------------------------
  // Template T1: Classic Left (logo left, business name + details right of logo, quote info right)
  // -------------------------------------------------------------
  if (templateId === 't1') {
    return React.createElement(
      View,
      {
        style: {
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          borderBottomWidth: 1.5,
          borderColor: accentColor,
          paddingBottom: 6,
          marginBottom: 8,
          width: '100%',
        },
      },
      // Left Group: Logo (only if exists) + Business & Contact Info
      React.createElement(
        View,
        {
          style: {
            flexDirection: 'row',
            alignItems: 'flex-start',
            flexGrow: 1,
            flexShrink: 1,
            minWidth: 0,
            marginRight: 12,
          },
        },
        logoBase64
          ? React.createElement(Image, {
              src: logoBase64,
              style: [styles.logoSmall, { marginRight: 8 }],
            })
          : null,
        React.createElement(
          View,
          {
            style: {
              flexGrow: 1,
              flexShrink: 1,
              minWidth: 0,
              alignItems: 'flex-start',
            },
          },
          businessName
            ? React.createElement(
                Text,
                {
                  style: {
                    fontSize: 14,
                    fontFamily: 'Mukta',
                    fontWeight: 'bold',
                    color: accentColor,
                    textAlign: 'left',
                  },
                },
                businessName
              )
            : null,
          tagline
            ? React.createElement(
                Text,
                {
                  style: [
                    styles.metaText,
                    { fontSize: 8.5, color: '#64748b', marginTop: 1 },
                  ],
                },
                tagline
              )
            : null,
          contactLine
            ? React.createElement(
                Text,
                {
                  style: [styles.metaText, { marginTop: 2, color: '#334155' }],
                },
                contactLine
              )
            : null,
          address
            ? React.createElement(
                Text,
                {
                  style: [
                    styles.metaText,
                    { fontSize: 7.5, color: '#64748b', marginTop: 1 },
                  ],
                },
                address
              )
            : null
        )
      ),
      // Right Block: Quote Info (fixed width)
      React.createElement(
        View,
        {
          style: {
            width: 140,
            flexShrink: 0,
            alignItems: 'flex-end',
          },
        },
        quoteInfoItems
      )
    );
  }

  // -------------------------------------------------------------
  // Template T2: Center Stack (Locked to Center)
  // -------------------------------------------------------------
  if (templateId === 't2') {
    return React.createElement(
      View,
      {
        style: {
          flexDirection: 'column',
          alignItems: 'center',
          borderBottomWidth: 1.5,
          borderColor: accentColor,
          paddingBottom: 6,
          marginBottom: 8,
        },
      },
      logoBase64
        ? React.createElement(Image, {
            src: logoBase64,
            style: [styles.logoSmall, { marginBottom: 3 }],
          })
        : null,
      businessName
        ? React.createElement(
            Text,
            {
              style: {
                fontSize: 16,
                fontFamily: 'Mukta',
                fontWeight: 'bold',
                color: accentColor,
                textAlign: 'center',
              },
            },
            businessName
          )
        : null,
      tagline
        ? React.createElement(
            Text,
            { style: [styles.metaTextCenter, { fontSize: 8.5, color: '#64748b' }] },
            tagline
          )
        : null,
      contactLine
        ? React.createElement(Text, { style: styles.metaTextCenter }, contactLine)
        : null,
      address
        ? React.createElement(Text, { style: styles.metaTextCenter }, address)
        : null,
      // Divider
      React.createElement(View, {
        style: {
          width: '100%',
          borderTopWidth: 0.5,
          borderColor: '#cbd5e1',
          marginVertical: 4,
        },
      }),
      // Quote Info Horizontal Row
      React.createElement(
        View,
        {
          style: {
            width: '100%',
            flexDirection: 'row',
            justifyContent: 'space-between',
            paddingHorizontal: 4,
          },
        },
        React.createElement(
          Text,
          { style: [styles.metaText, styles.bold] },
          `${labels.quote_no}: ${quoteNumber}`
        ),
        React.createElement(
          Text,
          { style: styles.metaText },
          `${labels.date}: ${formattedDate}`
        ),
        gstNumber
          ? React.createElement(
              Text,
              { style: styles.metaText },
              `${labels.gst}: ${gstNumber}`
            )
          : null,
        React.createElement(
          Text,
          { style: [styles.metaText, styles.validTill] },
          `${labels.valid_till}: ${validUntilDate}`
        )
      )
    );
  }

  // -------------------------------------------------------------
  // Template T3: Right Aligned (Locked to Right)
  // -------------------------------------------------------------
  if (templateId === 't3') {
    return React.createElement(
      View,
      {
        style: {
          flexDirection: 'column',
          alignItems: 'flex-end',
          borderBottomWidth: 1.5,
          borderColor: accentColor,
          paddingBottom: 6,
          marginBottom: 8,
        },
      },
      React.createElement(
        View,
        {
          style: {
            flexDirection: 'row',
            justifyContent: 'flex-end',
            alignItems: 'center',
            gap: 10,
          },
        },
        React.createElement(
          View,
          { style: { alignItems: 'flex-end' } },
          businessName
            ? React.createElement(
                Text,
                {
                  style: {
                    fontSize: 15,
                    fontFamily: 'Mukta',
                    fontWeight: 'bold',
                    color: accentColor,
                    textAlign: 'right',
                  },
                },
                businessName
              )
            : null,
          tagline
            ? React.createElement(
                Text,
                { style: [styles.metaTextRight, { fontSize: 8.5, color: '#64748b' }] },
                tagline
              )
            : null
        ),
        logoBase64
          ? React.createElement(Image, { src: logoBase64, style: styles.logoSmall })
          : null
      ),
      contactLine
        ? React.createElement(Text, { style: styles.metaTextRight }, contactLine)
        : null,
      address
        ? React.createElement(Text, { style: styles.metaTextRight }, address)
        : null,
      React.createElement(
        View,
        {
          style: {
            flexDirection: 'row',
            justifyContent: 'flex-end',
            gap: 12,
            marginTop: 4,
            paddingTop: 3,
            borderTopWidth: 0.5,
            borderColor: '#e2e8f0',
            width: '100%',
          },
        },
        React.createElement(
          Text,
          { style: [styles.metaText, styles.bold] },
          `${labels.quote_no}: ${quoteNumber}`
        ),
        React.createElement(
          Text,
          { style: styles.metaText },
          `${labels.date}: ${formattedDate}`
        ),
        gstNumber
          ? React.createElement(
              Text,
              { style: styles.metaText },
              `${labels.gst}: ${gstNumber}`
            )
          : null,
        React.createElement(
          Text,
          { style: [styles.metaText, styles.validTill] },
          `${labels.valid_till}: ${validUntilDate}`
        )
      )
    );
  }

  // -------------------------------------------------------------
  // Template T4: Split Bar
  // -------------------------------------------------------------
  if (templateId === 't4') {
    return React.createElement(
      View,
      { style: { marginBottom: 8 } },
      // Colored band
      React.createElement(
        View,
        {
          style: {
            backgroundColor: accentColor,
            paddingVertical: 5,
            paddingHorizontal: 8,
            borderRadius: 3,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          },
        },
        React.createElement(
          View,
          { style: { flexDirection: 'row', alignItems: 'center', gap: 8, maxWidth: '70%' } },
          logoBase64
            ? React.createElement(Image, {
                src: logoBase64,
                style: { width: 34, height: 34, objectFit: 'contain' },
              })
            : null,
          React.createElement(
            View,
            null,
            businessName
              ? React.createElement(
                  Text,
                  {
                    style: {
                      fontSize: 14,
                      fontFamily: 'Mukta',
                      fontWeight: 'bold',
                      color: bandTextColor,
                    },
                  },
                  businessName
                )
              : null,
            tagline
              ? React.createElement(
                  Text,
                  {
                    style: {
                      fontSize: 8,
                      fontFamily: 'Mukta',
                      color: bandTextColor,
                      opacity: 0.9,
                    },
                  },
                  tagline
                )
              : null
          )
        ),
        React.createElement(
          Text,
          {
            style: {
              fontSize: 10,
              fontFamily: 'Mukta',
              fontWeight: 'bold',
              color: bandTextColor,
            },
          },
          `${labels.quote_no}: ${quoteNumber}`
        )
      ),
      // Details row below band
      React.createElement(
        View,
        {
          style: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            borderBottomWidth: 1,
            borderColor: '#e2e8f0',
            paddingVertical: 4,
          },
        },
        React.createElement(
          View,
          { style: { maxWidth: '65%' } },
          contactLine
            ? React.createElement(Text, { style: styles.metaText }, contactLine)
            : null,
          address
            ? React.createElement(Text, { style: styles.metaText }, address)
            : null
        ),
        React.createElement(
          View,
          { style: { alignItems: 'flex-end' } },
          React.createElement(
            Text,
            { style: styles.metaTextRight },
            `${labels.date}: ${formattedDate}`
          ),
          gstNumber
            ? React.createElement(
                Text,
                { style: styles.metaTextRight },
                `${labels.gst}: ${gstNumber}`
              )
            : null,
          React.createElement(
            Text,
            { style: [styles.metaTextRight, styles.validTill] },
            `${labels.valid_till}: ${validUntilDate}`
          )
        )
      )
    );
  }

  // -------------------------------------------------------------
  // Template T5: Minimal
  // -------------------------------------------------------------
  if (templateId === 't5') {
    return React.createElement(
      View,
      {
        style: {
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          borderBottomWidth: 0.75,
          borderColor: '#e2e8f0',
          paddingBottom: 6,
          marginBottom: 8,
        },
      },
      React.createElement(
        View,
        { style: { maxWidth: '65%' } },
        logoBase64
          ? React.createElement(Image, {
              src: logoBase64,
              style: [styles.logoSmall, { marginBottom: 3 }],
            })
          : null,
        businessName
          ? React.createElement(
              Text,
              {
                style: {
                  fontSize: 15,
                  fontFamily: 'Mukta',
                  fontWeight: 'bold',
                  color: accentColor,
                },
              },
              businessName
            )
          : null,
        tagline
          ? React.createElement(
              Text,
              { style: [styles.metaText, { fontSize: 8, color: '#64748b' }] },
              tagline
            )
          : null,
        contactLine
          ? React.createElement(Text, { style: styles.metaText }, contactLine)
          : null,
        address
          ? React.createElement(Text, { style: styles.metaText }, address)
          : null
      ),
      React.createElement(
        View,
        { style: { alignItems: 'flex-end' } },
        quoteInfoItems
      )
    );
  }

  // -------------------------------------------------------------
  // Template T6: Boxed
  // -------------------------------------------------------------
  if (templateId === 't6') {
    return React.createElement(
      View,
      {
        style: {
          flexDirection: 'row',
          justifyContent: 'space-between',
          gap: 6,
          marginBottom: 8,
        },
      },
      // Left Box
      React.createElement(
        View,
        {
          style: {
            flex: 1,
            borderWidth: 1.2,
            borderColor: accentColor,
            borderRadius: 4,
            padding: 6,
            backgroundColor: '#ffffff',
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
          },
        },
        logoBase64
          ? React.createElement(Image, { src: logoBase64, style: styles.logoSmall })
          : null,
        React.createElement(
          View,
          { style: { flex: 1 } },
          businessName
            ? React.createElement(
                Text,
                {
                  style: {
                    fontSize: 13.5,
                    fontFamily: 'Mukta',
                    fontWeight: 'bold',
                    color: accentColor,
                  },
                },
                businessName
              )
            : null,
          tagline
            ? React.createElement(
                Text,
                { style: [styles.metaText, { fontSize: 8, color: '#64748b' }] },
                tagline
              )
            : null,
          contactLine
            ? React.createElement(Text, { style: styles.metaText }, contactLine)
            : null,
          address
            ? React.createElement(Text, { style: styles.metaText }, address)
            : null
        )
      ),
      // Right Box (Quote Info)
      React.createElement(
        View,
        {
          style: {
            width: '35%',
            borderWidth: 1.2,
            borderColor: accentColor,
            borderRadius: 4,
            padding: 6,
            backgroundColor: tintColor,
            justifyContent: 'center',
          },
        },
        quoteInfoItems
      )
    );
  }

  // Fallback to T1
  return null;
};
