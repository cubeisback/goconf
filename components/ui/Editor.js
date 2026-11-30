"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Strike from "@tiptap/extension-strike";
import TextAlign from "@tiptap/extension-text-align";
import { useEffect } from "react";
import Bold from "@/public/images/svg/bold_icon.svg";
import Italic from "@/public/images/svg/italic_icon.svg";
import Under from "@/public/images/svg/underline_icon.svg";
import ListBullets from "@/public/images/svg/list_bullets_icon.svg";
import ListNumbers from "@/public/images/svg/list_numbers_icon.svg";
import H2 from "@/public/images/svg/h2_icon.svg";
import H3 from "@/public/images/svg/h3_icon.svg";
import FormatClean from "@/public/images/svg/format_clean_icon.svg";
import Header from "@/public/images/svg/header_icon.svg";
import { css } from '@emotion/css';
import CharacterCount from '@tiptap/extension-character-count';

const textEditorPanel = css`
	button {
		display: flex;
	}
`;
const textEditorField = css`
	background: #fff;
	border-radius: 0 0 28px 28px;
	padding: 16px;
	font-size: 16px;
	line-height: 1.5;
	overflow-y: auto;

	p {
		line-height: 1.28;
	}
	h2 {
			font-size: 24px;
			line-height: 1.34;
	}
	h3 {
			font-size: 20px;
			font-weight: 500;
			line-height: 1.4;
	}
	ul {
			padding-left: 20px;
			display: flex;
			flex-direction: column;
			gap: 10px;
	}
	ol {
			padding-left: 20px;
			display: flex;
			flex-direction: column;
			gap: 10px;
	}

	& > div {
		& > div {
			& > * {
				&:last-child {
					padding-bottom: 16px;	
				}
			}
		}
	}
`;

export default function TextEditor({ content, onChange }) {
  const editor = useEditor({
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    extensions: [
      StarterKit.configure({
        underline: false,
        strike: false,
        link: false,
        trailingNode: false,
      }),
      Underline,
      Strike,
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
	  CharacterCount.configure({
		limit: 5000,
	  }),
    ],
    content: content || "",

	onUpdate({ editor }) {
		const html = editor.getHTML();
		const length = editor.storage.characterCount.characters();
		onChange?.(html, length);
	},
    editorProps: {
      transformPastedHTML(html) {

        return html.replace(/<a\b[^>]*>(.*?)<\/a>/gi, "$1");
      },
      attributes: {
        spellcheck: "true",
        autocapitalize: "sentences",
        autocomplete: "off",
        autocorrect: "off",
      },
    },
  });

  useEffect(() => {
    if (editor && content !== undefined && content !== editor.getHTML()) {
      editor.commands.setContent(content, { emitUpdate: false });
    }
  }, [content, editor]);

  if (!editor) {
    return null;
  }

  return (
    <>

		<div className={`texteditor_panel ${textEditorPanel}`} style={{
			userSelect: "none",
			borderRadius: '28px 28px 0px 0px',
			border: '2px solid #FFF',
			background: '#F5F7FA',
			padding: '16px 24px',
			display: 'flex',
			gap: 8,
		}}>
        <button
          	onClick={() => editor.chain().focus().toggleBold().run()}
          	disabled={!editor.can().toggleBold()}
			style={{
				display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',

			}}
			className={css`
						svg {
							path {
								transition: .3s ease-in-out;

								fill: ${editor.isActive("bold") && '#000'};
							}

							&:hover {
								path {
									fill: #000;
								}
							}
						}
					`}
          title="Жирный (Ctrl+B)"
        >
          <Bold />
        </button>

        <button
          onClick={() => editor.chain().focus().toggleItalic().run()}
          disabled={!editor.can().toggleItalic()}
          style={{ display: 'flex',
				alignItems: 'center',
				justifyContent: 'center',

			}}
			className={css`
						svg {
							path {
								transition: .3s ease-in-out;

								fill: ${editor.isActive("italic") && '#000'};
							}

							&:hover {
								path {
									fill: #000;
								}
							}
						}
					`}
          title="Курсив (Ctrl+I)"
        >
          <Italic />
        </button>

        <button
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          disabled={!editor.can().toggleUnderline()}
          style={{
			display: 'flex',
			alignItems: 'center',
				justifyContent: 'center',

          }}
		  className={css`
						svg {
							path {
								transition: .3s ease-in-out;

								fill: ${editor.isActive("underline") && '#000'};
							}

							&:hover {
								path {
									fill: #000;
								}
							}
						}
					`}
          title="Подчеркнутый (Ctrl+U)"
        >
          <Under />
        </button>

        <button
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          title="Маркированный список"
          style={{
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',

          }}
		  className={css`
						svg {
							path {
								transition: .3s ease-in-out;

								fill: ${editor.isActive("bulletList") && '#000'};
							}

							&:hover {
								path {
									fill: #000;
								}
							}
						}
					`}
        >
          <ListBullets />
        </button>

        <button
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          title="Нумерованный список"
          style={{
			display: 'flex',
			alignItems: 'center',
				justifyContent: 'center',

          }}
		  className={css`
						svg {
							path {
								transition: .3s ease-in-out;

								fill: ${editor.isActive("orderedList") && '#000'};
							}

							&:hover {
								path {
									fill: #000;
								}
							}
						}
					`}
        >
          <ListNumbers />
        </button>

		<div style={{
			position: 'relative',
			alignItems: 'center',
				justifyContent: 'center',

				}}>

			<div style={{

				display: 'flex',
				gap: 8
				}}>
				{[2, 3].map((level) => (

				<button
					key={level}
					onClick={() => editor.chain().focus().toggleHeading({ level }).run()}
					title={`Заголовок H${level}`}
					className={css`
						svg {
							path {
								transition: .3s ease-in-out;

								fill: ${editor.isActive("heading", { level }) && '#000'};
							}

							&:hover {
								path {
									fill: #000;
								}
							}
						}
					`}
				>
					{level === 2 ? <H2/> : <H3/>}
				</button>

				))}
			</div>
		</div>

        <button
          onClick={() => editor.chain().focus().unsetAllMarks().clearNodes().run()}
          title="Очистить форматирование"
		  style={{
			alignItems: 'center',
				justifyContent: 'center',

		  }}
		  className={css`
						svg {
							path {
								transition: .3s ease-in-out;
							}

							&:hover {
								path {
									fill: #000;
								}
							}
						}
					`}
        >
          <FormatClean />
        </button>
      </div>

      <div

		className={`texteditor_main ${textEditorField}`}

      >
        <EditorContent editor={editor} />
      </div>
    </>
  );
}
