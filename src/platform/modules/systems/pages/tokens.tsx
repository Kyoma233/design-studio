// The theme pages other than Colors, built from the tokens a prototype system's theme.css
// defines (src/platform/modules/systems/themeTokens.ts): typography, radius, shadows, spacing, and everything else.
// Each token is drawn with its own value (`var(--name)`), inside the system's theme class, and its
// value is read live, so the pages follow the color mode and the theme file.
import styles from './theme-docs.module.css';
import type { ReactNode } from 'react';
import { useComputed } from '@/platform/modules/systems/pages/foundations';
import type { ThemeToken, TokenGroup } from '@/platform/modules/systems/themeTokens';

type Props = { tokens: ThemeToken[] };

const inGroup = (tokens: ThemeToken[], group: TokenGroup) => tokens.filter(t => t.group === group);
// A token as a style value. Names come from our own parsed theme (themeTokens.ts checks them); this
// is the last check before one goes into a style. The declared value is the fallback, for a token
// the browser doesn't hold (an @theme inline one, which Tailwind uses but doesn't write out).
const ref = ({ name, value }: ThemeToken) => (/^--[\w-]+$/.test(name) ? `var(${name}, ${value})` : 'inherit');

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className={styles.sectionTitle}>{title}</h3>
      {children}
    </section>
  );
}

// A token's name, an optional sample of it, and its value as it is right now.
function TokenLine({ token, sample }: { token: ThemeToken; sample?: ReactNode }) {
  const { name } = token;
  const [valueRef, live] = useComputed(s => s.getPropertyValue(name).trim());
  const value = live || token.value;
  return (
    <div ref={valueRef} className={styles.tokenLine}>
      <code className={styles.tokenName}>{name}</code>
      <div className='min-w-0'>{sample}</div>
      <code className={styles.tokenValue} title={value}>
        {value}
      </code>
    </div>
  );
}

const Lines = ({ children }: { children: ReactNode }) => <div className={styles.lines}>{children}</div>;

function FontFamily({ token }: { token: ThemeToken }) {
  const [familyRef, live] = useComputed(s => s.getPropertyValue(token.name).trim());
  const value = live || token.value;
  return (
    <div ref={familyRef} className={styles.family}>
      <p className={styles.familySample} style={{ fontFamily: ref(token) }}>
        The quick brown fox jumps over the lazy dog
      </p>
      <p className={styles.familyValue} title={value}>
        <span className='text-foreground'>{token.name}</span>: {value}
      </p>
    </div>
  );
}

export function TypographyTokens({ tokens }: Props) {
  const all = inGroup(tokens, 'typography');
  const weights = all.filter(t => t.name.startsWith('--font-weight-'));
  const families = all.filter(
    t =>
      t.name.startsWith('--font-') &&
      !weights.includes(t) &&
      !t.name.startsWith('--font-size') &&
      !t.name.includes('--', 2),
  );
  // Tailwind's text-xs also sets its line height in --text-xs--line-height: a size has one "--".
  const sizes = all.filter(t => /^--text-[^-]+(-[^-]+)*$/.test(t.name) && !t.name.includes('--', 2));
  const rest = all.filter(t => ![...weights, ...families, ...sizes].includes(t));
  return (
    <div className={styles.sections}>
      {families.length > 0 && (
        <Section title='字体族'>
          <div className={styles.families}>
            {families.map(t => (
              <FontFamily key={t.name} token={t} />
            ))}
          </div>
        </Section>
      )}
      <Section title='尺寸'>
        <Lines>
          {sizes.map(t => (
            <TokenLine
              key={t.name}
              token={t}
              sample={
                <span
                  className={styles.typeSample}
                  style={{ fontSize: ref(t), lineHeight: `var(${t.name}--line-height, normal)` }}
                >
                  敏捷的棕色狐狸
                </span>
              }
            />
          ))}
        </Lines>
        {sizes.length === 0 && <p className={styles.note}>此设计系统的主题中未声明字体大小。</p>}
      </Section>
      <Section title='字重'>
        <Lines>
          {weights.map(t => (
            <TokenLine
              key={t.name}
              token={t}
              sample={
                <span className={styles.weightSample} style={{ fontWeight: ref(t) }}>
                  The quick brown fox
                </span>
              }
            />
          ))}
        </Lines>
        {weights.length === 0 && <p className={styles.note}>此设计系统的主题中未声明字体粗细。</p>}
      </Section>
      {rest.length > 0 && (
        <Section title='其他'>
          <Lines>
            {rest.map(t => (
              <TokenLine key={t.name} token={t} />
            ))}
          </Lines>
        </Section>
      )}
    </div>
  );
}

// Preview exactly the radius tokens declared by this system.
export function RadiusTokens({ tokens }: Props) {
  return (
    <Lines>
      {inGroup(tokens, 'radius').map(t => (
        <TokenLine
          key={t.name}
          token={t}
          sample={<div className={styles.radiusSample} style={{ borderRadius: ref(t) }} />}
        />
      ))}
    </Lines>
  );
}

export function ShadowTokens({ tokens }: Props) {
  return (
    <div className='text-foreground'>
      <Lines>
        {inGroup(tokens, 'shadows').map(t => (
          <TokenLine
            key={t.name}
            token={t}
            sample={
              t.name.startsWith('--text-shadow') ? (
                <span style={{ textShadow: ref(t) }}>敏捷的棕色狐狸</span>
              ) : (
                <div
                  className={styles.shadowSample}
                  style={
                    t.name.startsWith('--drop-shadow') ? { filter: `drop-shadow(${ref(t)})` } : { boxShadow: ref(t) }
                  }
                />
              )
            }
          />
        ))}
      </Lines>
    </div>
  );
}

export function SpacingTokens({ tokens }: Props) {
  const all = inGroup(tokens, 'spacing');
  const widths = all.filter(t => t.name.startsWith('--container-'));
  const spacing = all.filter(t => !widths.includes(t));
  return (
    <div className={styles.sections}>
      {spacing.length > 0 && (
        <Section title='间距'>
          <Lines>
            {spacing.map(t => (
              <TokenLine
                key={t.name}
                token={t}
                sample={<div className={styles.spacingSample} style={{ width: ref(t) }} />}
              />
            ))}
          </Lines>
        </Section>
      )}
      {widths.length > 0 && (
        <Section title='容器宽度'>
          <p className={styles.note}>内容与布局的最大宽度，独立于间距标尺。</p>
          <Lines>
            {widths.map(t => (
              <TokenLine key={t.name} token={t} />
            ))}
          </Lines>
        </Section>
      )}
    </div>
  );
}

export function OtherTokens({ tokens, group = 'other' }: Props & { group?: TokenGroup }) {
  return (
    <div className='text-foreground'>
      <Lines>
        {inGroup(tokens, group).map(t => (
          <TokenLine key={t.name} token={t} />
        ))}
      </Lines>
    </div>
  );
}
