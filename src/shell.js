/* What stands round every page: the bar, the tabs on a phone, the menu of hats, the foot. */
import { icon } from './views.js';
export const shell = (to, body = '') => `<a class="skip" href="#page">Skip to the page</a>
<header id="bar"><a class="name" href="${to('')}">every hat</a>
<button class="big" data-open data-nav="hats">Hats</button><a class="big" data-nav="questions" href="${to('questions')}">Questions</a><a class="big" data-nav="episodes" href="${to('episodes')}">Episodes</a><a class="big" data-nav="arguments" href="${to('arguments')}">Arguments</a><a class="big" data-nav="kept" href="${to('kept')}">Kept <span data-count hidden></span></a><a class="big" data-nav="search" href="${to('search')}" aria-label="Search">${icon.search}</a><button data-theme aria-label="Light or dark">${icon.moon}</button></header>
<main id="page" tabindex="-1"${body}</main>
<footer id="foot"><p>Made by a listener. Not connected with Lenny Rachitsky or Lenny’s Podcast. Every hat is drawn in code.</p><a href="${to('questions')}">Questions</a><a href="${to('guests')}">People</a><a href="${to('start')}">Fourteen to start with</a><a href="${to('arguments')}">Arguments</a><a href="${to('about')}">About</a></footer>
<nav id="tabs" aria-label="Main"><button data-open data-nav="hats">${icon.hats}Hats</button><a data-nav="search" href="${to('search')}">${icon.search}Search</a><a data-nav="episodes" href="${to('episodes')}">${icon.tape}Episodes</a><a data-nav="questions" href="${to('questions')}"><svg viewBox="0 0 24 24"><path d="M8.500 9a3.500 3.500 0 1 1 5.200 3c-1.200.7-1.700 1.300-1.700 2.700M12 18.200v.1"/></svg>Ask</a><a data-nav="kept" href="${to('kept')}">${icon.under}Kept<span data-count hidden></span></a></nav>
<dialog id="menu" aria-label="All fifteen hats"><div><header><h2>Fifteen hats</h2><button class="btn quiet" data-close>Close</button></header><div id="menuwall"></div></div></dialog>
<div id="flood" aria-hidden="true"></div><div id="peek" hidden><b></b><span></span></div>`;
