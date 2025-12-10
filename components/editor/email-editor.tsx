"use client";

import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Placeholder from "@tiptap/extension-placeholder";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Bold, Italic, List, ListOrdered, Variable } from "lucide-react";

interface EmailEditorProps {
  content: string;
  onChange: (content: string) => void;
  placeholder?: string;
}

const VARIABLES = [
  { label: "First Name", value: "{{firstName}}" },
  { label: "Last Name", value: "{{lastName}}" },
  { label: "Full Name", value: "{{fullName}}" },
  { label: "Email", value: "{{email}}" },
  { label: "Company", value: "{{company}}" },
  { label: "Job Title", value: "{{jobTitle}}" },
];

export function EmailEditor({ content, onChange, placeholder }: EmailEditorProps) {
  const [isVariableMenuOpen, setIsVariableMenuOpen] = useState(false);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Placeholder.configure({
        placeholder: placeholder || "Write your email content here...",
      }),
    ],
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class:
          "prose prose-sm max-w-none min-h-[200px] focus:outline-none px-3 py-2",
      },
    },
  });

  // Update editor content when prop changes
  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content);
    }
  }, [editor, content]);

  const insertVariable = (variable: string) => {
    if (editor) {
      editor.chain().focus().insertContent(variable).run();
    }
    setIsVariableMenuOpen(false);
  };

  if (!editor) {
    return null;
  }

  return (
    <div className="border rounded-lg" data-testid="email-editor">
      {/* Toolbar */}
      <div className="border-b px-2 py-1 flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={editor.isActive("bold") ? "bg-muted" : ""}
        >
          <Bold className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={editor.isActive("italic") ? "bg-muted" : ""}
        >
          <Italic className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={editor.isActive("bulletList") ? "bg-muted" : ""}
        >
          <List className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={editor.isActive("orderedList") ? "bg-muted" : ""}
        >
          <ListOrdered className="h-4 w-4" />
        </Button>

        <div className="h-4 w-px bg-border mx-1" />

        <DropdownMenu open={isVariableMenuOpen} onOpenChange={setIsVariableMenuOpen}>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm">
              <Variable className="h-4 w-4 mr-1" />
              Insert Variable
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            {VARIABLES.map((v) => (
              <DropdownMenuItem
                key={v.value}
                onClick={() => insertVariable(v.value)}
              >
                <span className="font-mono text-xs bg-muted px-1 rounded mr-2">
                  {v.value}
                </span>
                {v.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Editor Content */}
      <EditorContent editor={editor} />
    </div>
  );
}
