'use client';

import { useEffect, useRef, useSyncExternalStore } from 'react';
import {
  getSavedLanguage,
  subscribeToLanguage,
  translateText,
} from '@/lib/i18n';

const TEXT_ATTRIBUTES = ['placeholder', 'title', 'aria-label', 'alt'];
const SKIP_CONTENT_TAGS = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'CODE', 'PRE', 'NOSCRIPT']);

export default function LanguageTranslator() {
  const language = useSyncExternalStore(subscribeToLanguage, getSavedLanguage, () => 'en');
  const translationState = useRef({
    originalText: new WeakMap(),
    appliedText: new WeakMap(),
    originalAttributes: new WeakMap(),
    appliedAttributes: new WeakMap(),
  });

  useEffect(() => {
    document.documentElement.lang = language;
    const { originalText, appliedText, originalAttributes, appliedAttributes } = translationState.current;

    function translateNode(node) {
      if (node.nodeType === Node.TEXT_NODE) {
        const parent = node.parentElement;
        if (!parent || parent.isContentEditable || SKIP_CONTENT_TAGS.has(parent.tagName) || parent.closest('textarea, code, pre, script, style, [translate="no"], [data-no-translate]')) return;

        const current = node.nodeValue;
        let original = originalText.get(node);
        const lastApplied = appliedText.get(node);
        if (original === undefined || current !== lastApplied) {
          original = current;
          originalText.set(node, original);
        }
        const next = translateText(language, original);
        appliedText.set(node, next);
        if (current !== next) node.nodeValue = next;
        return;
      }

      if (node.nodeType !== Node.ELEMENT_NODE) return;
      const element = node;
      if (SKIP_CONTENT_TAGS.has(element.tagName) || element.closest('textarea, code, pre, script, style, [translate="no"], [data-no-translate]')) return;

      const attributes = [...TEXT_ATTRIBUTES];
      if (element.tagName === 'META' && element.getAttribute('name') === 'description') attributes.push('content');
      if (element.tagName === 'INPUT' && ['button', 'submit', 'reset'].includes(element.type)) attributes.push('value');

      for (const name of attributes) {
        if (!element.hasAttribute(name)) continue;
        const current = element.getAttribute(name);
        let originals = originalAttributes.get(element);
        let applied = appliedAttributes.get(element);
        if (!originals) {
          originals = new Map();
          originalAttributes.set(element, originals);
        }
        if (!applied) {
          applied = new Map();
          appliedAttributes.set(element, applied);
        }
        if (!originals.has(name) || current !== applied.get(name)) originals.set(name, current);
        const next = translateText(language, originals.get(name));
        applied.set(name, next);
        if (current !== next) element.setAttribute(name, next);
      }

      for (const child of node.childNodes) translateNode(child);
    }

    translateNode(document.body);
    translateNode(document.head);

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === 'characterData') {
          translateNode(mutation.target);
        } else if (mutation.type === 'attributes') {
          translateNode(mutation.target);
        } else {
          for (const addedNode of mutation.addedNodes) translateNode(addedNode);
        }
      }
    });
    const observerOptions = {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: [...TEXT_ATTRIBUTES, 'content', 'value'],
    };
    observer.observe(document.body, observerOptions);
    observer.observe(document.head, observerOptions);

    return () => observer.disconnect();
  }, [language]);

  return null;
}

