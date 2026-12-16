"use client";

import { useState, type ReactNode } from "react";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import { Node, mergeAttributes } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import { Bold, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Quote, Redo2, Undo2, Unlink } from "lucide-react";
import { Button } from "@/components/admin/ui";
import { MediaPicker } from "./MediaPicker";

/*
 * The article editor. It only offers what the public blog styles: sub-headings, paragraphs, bold, italic, links,
 * bulleted and numbered lists, quotes and images (plus plain tables, kept so migrated articles that have one
 * survive editing). The server cleans the HTML against the same list (lib/blog/html.ts).
 */

// Plain tables: rows of header and body cells holding text. No table tools; cells are edited as text.
const Table = Node.create({
  name: "table",
  group: "block",
  content: "tableRow+",
  isolating: true,
  parseHTML: () => [{ tag: "table" }],
  renderHTML: ({ HTMLAttributes }) => ["table", mergeAttributes(HTMLAttributes), ["tbody", 0]],
});
const TableRow = Node.create({ name: "tableRow", content: "(tableHeader | tableCell)+", parseHTML: () => [{ tag: "tr" }], renderHTML: () => ["tr", 0] });
const TableHeader = Node.create({ name: "tableHeader", content: "inline*", isolating: true, parseHTML: () => [{ tag: "th" }], renderHTML: () => ["th", 0] });
const TableCell = Node.create({ name: "tableCell", content: "inline*", isolating: true, parseHTML: () => [{ tag: "td" }], renderHTML: () => ["td", 0] });

// Images keep their size, so the page can reserve space for them while loading.
const SizedImage = Image.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      width: { default: null, parseHTML: (el) => el.getAttribute("width"), renderHTML: (a) => (a.width ? { width: a.width } : {}) },
      height: { default: null, parseHTML: (el) => el.getAttribute("height"), renderHTML: (a) => (a.height ? { height: a.height } : {}) },
    };
  },
});

function Tool({ label, active, disabled, onClick, children }: { label: string; active?: boolean; disabled?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" className="a-tool" aria-label={label} title={label} aria-pressed={active} disabled={disabled} onMouseDown={(e) => e.preventDefault()} onClick={onClick}>
      {children}
    </button>
  );
}

function Toolbar({ editor, onImage, onLink }: { editor: Editor; onImage: () => void; onLink: () => void }) {
  const s = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      ul: e.isActive("bulletList"),
      ol: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      link: e.isActive("link"),
      undo: e.can().undo(),
      redo: e.can().redo(),
    }),
  });
  const c = () => editor.chain().focus();
  return (
    <div className="a-toolbar" role="toolbar" aria-label="Formatting">
      <div className="a-toolbar__group">
        <Tool label="Heading" active={s.h2} onClick={() => c().toggleHeading({ level: 2 }).run()}>
          <Heading2 aria-hidden="true" />
        </Tool>
        <Tool label="Sub-heading" active={s.h3} onClick={() => c().toggleHeading({ level: 3 }).run()}>
          <Heading3 aria-hidden="true" />
        </Tool>
      </div>
      <div className="a-toolbar__group">
        <Tool label="Bold" active={s.bold} onClick={() => c().toggleBold().run()}>
          <Bold aria-hidden="true" />
        </Tool>
        <Tool label="Italic" active={s.italic} onClick={() => c().toggleItalic().run()}>
          <Italic aria-hidden="true" />
        </Tool>
        <Tool label={s.link ? "Edit link" : "Add link"} active={s.link} onClick={onLink}>
          <Link2 aria-hidden="true" />
        </Tool>
      </div>
      <div className="a-toolbar__group">
        <Tool label="Bulleted list" active={s.ul} onClick={() => c().toggleBulletList().run()}>
          <List aria-hidden="true" />
        </Tool>
        <Tool label="Numbered list" active={s.ol} onClick={() => c().toggleOrderedList().run()}>
          <ListOrdered aria-hidden="true" />
        </Tool>
        <Tool label="Quote" active={s.quote} onClick={() => c().toggleBlockquote().run()}>
          <Quote aria-hidden="true" />
        </Tool>
        <Tool label="Insert image" onClick={onImage}>
          <ImagePlus aria-hidden="true" />
        </Tool>
      </div>
      <div className="a-toolbar__group">
        <Tool label="Undo" disabled={!s.undo} onClick={() => c().undo().run()}>
          <Undo2 aria-hidden="true" />
        </Tool>
        <Tool label="Redo" disabled={!s.redo} onClick={() => c().redo().run()}>
          <Redo2 aria-hidden="true" />
        </Tool>
      </div>
    </div>
  );
}

/** A web address typed by staff, made usable: "www.x.com" → https://www.x.com; site pages stay relative. */
function normaliseUrl(v: string) {
  const u = v.trim();
  if (!u) return "";
  if (/^(https?:|mailto:|tel:|\/|#)/i.test(u)) return u;
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(u)) return `mailto:${u}`;
  return `https://${u}`;
}

export function RichEditor({ id, initialHtml, onChange, invalid, describedBy }: { id: string; initialHtml: string; onChange: (html: string) => void; invalid?: boolean; describedBy?: string }) {
  const [picker, setPicker] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        code: false,
        codeBlock: false,
        strike: false,
        underline: false,
        horizontalRule: false,
        link: { openOnClick: false, autolink: true, defaultProtocol: "https", protocols: ["http", "https", "mailto", "tel"], HTMLAttributes: { rel: null, target: null } },
      }),
      SizedImage.configure({ inline: false }),
      Table,
      TableRow,
      TableHeader,
      TableCell,
    ],
    content: initialHtml,
    editorProps: {
      attributes: { id, class: "a-prose", role: "textbox", "aria-multiline": "true", "aria-label": "Article text", ...(invalid ? { "aria-invalid": "true" } : {}), ...(describedBy ? { "aria-describedby": describedBy } : {}) },
    },
    onUpdate: ({ editor: e }) => onChange(e.isEmpty ? "" : e.getHTML()),
  });

  const openLink = () => {
    if (!editor) return;
    setLinkUrl(editor.getAttributes("link").href ?? "");
    setLinkOpen(true);
  };
  const applyLink = () => {
    if (!editor) return;
    const href = normaliseUrl(linkUrl);
    const chain = editor.chain().focus().extendMarkRange("link");
    if (href) chain.setLink({ href }).run();
    else chain.unsetLink().run();
    // Carry on typing after the link rather than over it.
    editor.commands.setTextSelection(editor.state.selection.to);
    setLinkOpen(false);
  };

  return (
    <div className="a-editor">
      {editor && <Toolbar editor={editor} onImage={() => setPicker(true)} onLink={openLink} />}
      {editor && linkOpen && (
        <div className="a-linkbar">
          <label htmlFor={`${id}-link`} className="a-label">
            Link address
          </label>
          <input
            id={`${id}-link`}
            className="a-input"
            value={linkUrl}
            autoFocus
            placeholder="https://… or /admission/apply"
            onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                applyLink();
              }
              if (e.key === "Escape") setLinkOpen(false);
            }}
          />
          <Button size="sm" variant="primary" onClick={applyLink}>
            Apply
          </Button>
          {editor.isActive("link") && (
            <Button
              size="sm"
              icon={<Unlink aria-hidden="true" />}
              onClick={() => {
                editor.chain().focus().extendMarkRange("link").unsetLink().run();
                setLinkOpen(false);
              }}
            >
              Remove link
            </Button>
          )}
          <Button size="sm" variant="ghost" onClick={() => setLinkOpen(false)}>
            Cancel
          </Button>
          <span className="a-hint">Select the words to link first. Other sites open in a new tab.</span>
        </div>
      )}
      {editor ? <EditorContent editor={editor} /> : <div className="a-prose a-prose--loading">Loading the editor…</div>}
      <MediaPicker
        open={picker}
        title="Insert an image"
        onClose={() => setPicker(false)}
        onPick={(img) => {
          editor?.chain().focus().setImage({ src: img.url, alt: img.alt, ...(img.width ? { width: img.width, height: img.height } : {}) } as { src: string; alt: string }).run();
          setPicker(false);
        }}
      />
    </div>
  );
}
