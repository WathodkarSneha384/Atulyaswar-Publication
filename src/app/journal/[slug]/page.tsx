import { notFound } from "next/navigation";
import BoardMembersList from "@/components/BoardMembersList";
import ContactUsForm from "@/components/ContactUsForm";
import ArchiveIssuesClient from "@/components/ArchiveIssuesClient";
import SubmitManuscriptForm from "@/components/SubmitManuscriptForm";
import JournalShell from "@/components/JournalShell";
import { listApprovedIssueEntriesForIssue } from "@/lib/issueEntrySubmissionStore";
import { getArchiveIssues, getCurrentIssue, listIssues } from "@/lib/issueStore";
import { listManuscripts } from "@/lib/manuscriptStore";
import { getStoredIssueDisplayLabels, parseVolumeFromDisplay } from "@/lib/volumeIssue";
import archiveDummyData from "@/data/archiveDummyData.json";

/** Always read current issue / KV on each request (avoids stale prerendered “static” volume lines). */
export const dynamic = "force-dynamic";

type JournalSubPageProps = {
  params: Promise<{ slug: string }>;
};

export default async function JournalSubPage({ params }: JournalSubPageProps) {
  const { slug } = await params;

  return (
    <JournalShell activePath={`/journal/${slug}`}>
      {await renderMenuPage(slug)}
    </JournalShell>
  );
}

async function renderMenuPage(slug: string) {
  if (slug === "about") {
    return (
      <>
        <section className="about-page-wrap">
          <h2 className="menu-page-title">About</h2>
          <article className="about-content-card">
            <p>
              It is with great pride that we introduce Atulyaswar, a dedicated
              platform for scholarship in Indian Classical Music.
            </p>
            <p>
              Rooted in the Guru-Shishya Parampara and adapted for the digital age,
              this journal bridges practitioners and researchers through open access
              knowledge.
            </p>
            <p>
              We invite scholars and performers alike to explore, contribute, and
              shape new perspectives in the evolving landscape of Indian music
              research.
            </p>
            <p>
              Guided by a distinguished Editorial Board and Advisors, Atulyaswar is
              enriched by the expertise of eminent scholars and artists who have
              made significant contributions to Indian classical music and academia:
            </p>
            <div className="journal-particulars">
              <h3>Journal Particulars</h3>
              <div className="issue-table-wrap">
                <table className="journal-particulars-table">
                  <tbody>
                    <tr>
                      <th scope="row">Title</th>
                      <td>Atulyaswar A peer reviewed, Indian Music Journal</td>
                    </tr>
                    <tr>
                      <th scope="row">Frequency of publication</th>
                      <td>Yearly Twice</td>
                    </tr>
                    <tr>
                      <th scope="row">ISSN</th>
                      <td>In Process</td>
                    </tr>
                    <tr>
                      <th scope="row">Languages</th>
                      <td>English, Hindi, Marathi</td>
                    </tr>
                    <tr>
                      <th scope="row">Journal Starting Year</th>
                      <td>2026</td>
                    </tr>
                    <tr>
                      <th scope="row">Format of Publication</th>
                      <td>Online only</td>
                    </tr>
                    <tr>
                      <th scope="row">Subject</th>
                      <td>
                        Indian Music, Percussion, Instrumental Music, Music and
                        Interdisciplinary
                      </td>
                    </tr>
                    <tr>
                      <th scope="row">Publisher Details &amp; Address</th>
                      <td>
                        Atulyaswar Publication - 14/2, Atulyaswar Musicals, Shinde
                        Nagar, Bavdhan, Pune, 411021
                      </td>
                    </tr>
                    <tr>
                      <th scope="row">Email</th>
                      <td>
                        <a
                          className="inline-link"
                          href="mailto:atulyaswarpublication@gmail.com"
                        >
                          atulyaswarpublication@gmail.com
                        </a>
                      </td>
                    </tr>
                    <tr>
                      <th scope="row">Phone No</th>
                      <td>
                        <a className="inline-link" href="tel:+919765556076">
                          +91 9765556076
                        </a>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
            <div className="about-board-embedded">
              <BoardMembersList />
            </div>
          </article>
        </section>
      </>
    );
  }

  if (slug === "editorial-board") {
    return (
      <>
        <h2 className="menu-page-title">Board Members</h2>
        <BoardMembersList />
      </>
    );
  }

  if (slug === "current-issue") {
    const currentIssue = await getCurrentIssue();
    const approvedEntries = currentIssue
      ? await listApprovedIssueEntriesForIssue(currentIssue.id)
      : [];
    const issueLabels = currentIssue
      ? getStoredIssueDisplayLabels(currentIssue)
      : null;

    const adminVolumeValue = currentIssue
      ? parseVolumeFromDisplay(currentIssue.volumeDisplay) ||
        currentIssue.volume?.trim() ||
        issueLabels?.volumeLabel ||
        ""
      : "";
    const adminIssueNoValue = currentIssue?.issueNo?.trim() || issueLabels?.issueNoLabel || "";
    const adminTitle = currentIssue?.title?.trim() || "";
    const showAdminTitle = adminTitle.length > 0 && !/^issue\s*\d+/i.test(adminTitle);

    return (
      <>
        <h2 className="menu-page-title">Current Issue</h2>
        {currentIssue && issueLabels ? (
          <>
            <p className="issue-title-row">
              <strong>Atulyaswar</strong>
            </p>
            {showAdminTitle ? (
              <p>
                <strong>Title:</strong> {adminTitle}
              </p>
            ) : null}
            <p>
              <strong>Publication Window:</strong>{" "}
              {currentIssue.publicationWindow?.trim() || issueLabels.periodLabel}
            </p>
            <p>
              <strong>Volume {adminVolumeValue} | Issue No {adminIssueNoValue}</strong>
            </p>
            <div className="issue-table-wrap">
              <table className="issue-table">
                <thead>
                  <tr>
                    <th>Sr. No.</th>
                    <th>Title</th>
                    <th>Author</th>
                    <th>Read</th>
                  </tr>
                </thead>
                <tbody>
                  {approvedEntries.length === 0 ? (
                    <tr>
                      <td>1</td>
                      <td>Issue content will be added soon</td>
                      <td>TBD</td>
                      <td>-</td>
                    </tr>
                  ) : (
                    approvedEntries.map((entry) => (
                      <tr key={entry.id}>
                        <td>{entry.srNo}</td>
                        <td>{entry.title}</td>
                        <td>{entry.author}</td>
                        <td>
                          {entry.readUrl ? (
                            <a
                              href={entry.readUrl}
                              className="inline-link"
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Read
                            </a>
                          ) : (
                            <span>-</span>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <p>Current issue is not published yet.</p>
        )}
      </>
    );
  }

  if (slug === "archive") {
    const [archiveIssues, allIssues] = await Promise.all([getArchiveIssues(), listIssues()]);
    const archiveEnabled = allIssues.length >= 2;
    const issuesForView = archiveIssues.length > 0 ? archiveIssues : archiveDummyData;

    return (
      <>
        <ArchiveIssuesClient archiveEnabled={archiveEnabled} issues={issuesForView} />
      </>
    );
  }

  if (slug === "guidelines") {
    return (
      <>
        <h2 className="menu-page-title">Guidelines for Authors</h2>
        <ul className="guideline-list manuscript-guideline-list">
          <li>
            Research paper should be written in following format.
            <ul className="sub-guideline-list manuscript-sub-guideline-list">
              <li>Title of Paper</li>
              <li>Author(s) name with full official designation, institute name, Email, Contact No</li>
              <li>Abstract</li>
              <li>Keywords</li>
              <li>Introduction</li>
              <li>Main body</li>
              <li>Observation/Analysis</li>
              <li>Result</li>
              <li>
                Reference/Bibliography (in any recognized format).{" "}
                <a
                  href="/documents/Chicago_Manual_of_Style.pdf"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-link"
                >
                  Chicago Manual of Style (PDF)
                </a>
              </li>
            </ul>
          </li>
          <li>Submit your manuscript through this website only.</li>
          <li>Word limit is Minimum 2000 to Maximum 5000.</li>
          <li>Fonts allowed: English - Times New Roman in 12 font size, Hindi/Marathi - Unicode Mangal font.</li>
          <li>
            Authors will be notified via email regarding the outcome of the
            review process and the subsequent acceptance or rejection of their
            manuscript.
          </li>
          <li>
            The Editor reserves the right to make necessary linguistic,
            grammatical, and formatting adjustments to manuscripts to ensure
            clarity and adherence to the journal&apos;s guidelines.
          </li>
          <li>
            Authors must adhere to strict ethical standards and avoid the following forms of misconduct:
            <ul className="sub-guideline-list manuscript-sub-guideline-list">
              <li>
                Misrepresentation: Including any false, fraudulent, misleading,
                or fabricated information within the manuscript.
              </li>
              <li>
                Content Liability: Ambiguous content or errors that may lead to
                the misinterpretation of research findings.
              </li>
            </ul>
            In such cases, after consulting with Author, the Journal will
            publish the revised paper.
          </li>
          <li>If plagiarism is identified that violates UGC guidelines, the paper may be rejected.</li>
          <li>
            If submitted manuscript is already published elsewhere, in any form
            (book/chapter in book/book section/research paper etc), the paper
            will be rejected.
          </li>
          <li>
            Author should obtain Plagiarism Report through
            DrillBit/Turnitin/ithenticate softwares and upload it while
            submitting the paper.
          </li>
        </ul>
      </>
    );
  }

  if (slug === "contact-us") {
    return (
      <>
        <h2 className="menu-page-title">Contact Us</h2>
        <p className="contact-address">
          <strong>Publisher Address:</strong> 14/2, Atulyaswar Musicals, Shinde
          Nagar, Bavdhan, Pune, 411021
        </p>
        <p className="contact-intro">
          Reach out to us for assistance with the following:
        </p>
        <ul className="contact-assistance-list">
          <li>Queries</li>
          <li>Topics of research papers</li>
          <li>Advertisements</li>
          <li>Promotional activities</li>
        </ul>
        <ContactUsForm />
      </>
    );
  }

  if (slug === "submit-manuscript") {
    return (
      <>
        <h2 className="menu-page-title">Submit Manuscript</h2>
        <p>
          Submit your manuscript using the form below.
        </p>
        <SubmitManuscriptForm />
      </>
    );
  }

  if (slug === "manuscripts") {
    const approved = await listManuscripts("approved");

    return (
      <>
        <h2 className="menu-page-title">Manuscripts</h2>
        <p>Approved manuscripts are listed below.</p>
        {approved.length === 0 ? (
          <p>No approved manuscripts yet.</p>
        ) : (
          <div className="admin-list">
            {approved.map((item) => (
              <article key={item.id} className="admin-manuscript-card">
                <h3>{item.title}</h3>
                <p><strong>Author(s):</strong> {item.authorNames}</p>
                <p>
                  <strong>Designation(s):</strong>
                  {" "}
                  {item.designations.join(", ") || "N/A"}
                </p>
                <p><strong>Email:</strong> {item.email}</p>
                <p><strong>Submitted:</strong> {new Date(item.createdAt).toLocaleDateString()}</p>
              </article>
            ))}
          </div>
        )}
      </>
    );
  }

  if (slug === "open-access-policy") {
    return (
      <>
        <h2 className="menu-page-title">Open Access Policy</h2>
        <p>
          Atulyaswar Journal follows the principle that making research freely
          available to the readers supports a greater global exchange of
          knowledge. Atulyaswar Journal provides free and unlimited reading
          access of the full text of published research papers to its readers
          without paywall barriers.
        </p>
        <p>
          It is 24×7 freely available to read on this website (in online form
          only) without any subscription. It provides readers a link to the full
          texts. Atulyaswar Journal has a citation-friendly, easily discoverable
          publication model.
        </p>

        <h3>Copyright, Author Rights and Licensing Terms</h3>
        <p>
          Reproduction of any content published in Atulyaswar Journal requires
          prior written consent from the Editor.
        </p>
        <p>
          Upon submission of manuscripts via the official website, authors agree
          to grant
          Atulyaswar Journal an irrevocable license to publish the submitted
          material.
        </p>
        <p>
          Authors are solely responsible for obtaining permissions for copyrighted
          material included in submissions. Atulyaswar Journal disclaims all
          liability for copyright infringements resulting from published content.
        </p>

        <h3>Declarations from the Journal</h3>
        <ol className="guideline-list">
          <li>
            Manuscripts submitted to Atulyaswar Journal are evaluated through a
            double-blind review process conducted by subject experts. Double
            Blind review means confidentiality of the reviewer&apos;s identities
            from authors and authors&apos; identities from reviewers.
          </li>
          <li>
            Opinions and views expressed/written in published journal issues are
            strictly those of the respective authors. Atulyaswar Journal and its
            editors disclaim any responsibility for the views or statements
            contained therein.
          </li>
        </ol>
      </>
    );
  }

  notFound();
}
